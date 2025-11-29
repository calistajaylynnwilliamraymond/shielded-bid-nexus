// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint64, externalEuint64, ebool } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaConfig } from "@fhevm/solidity/config/ZamaConfig.sol";
import { CoprocessorConfig } from "@fhevm/solidity/lib/Impl.sol";

interface IKMSVerifier {
    function verifyDecryptionEIP712KMSSignatures(
        bytes32[] memory handlesList,
        bytes memory decryptedResult,
        bytes memory decryptionProof
    ) external returns (bool);
}

/// @title ShieldedAuction - Confidential sealed-bid auction using FHEVM
contract ShieldedAuction {
    address public seller;
    uint256 public biddingEnd;
    bool public ended;

    // Store encrypted bids
    mapping(address => euint64) private _bids;
    mapping(address => bool) private _isBidder;
    address[] private _bidders;

    address public highestBidder;
    euint64 private highestBid;
    bytes32 public highestBidHandle;

    // FHEVM 0.9: Event-driven reveal state
    bool public revealRequested;
    uint64 public revealedHighestBid;
    bool public resolved;

    // Track decryptable winner handles
    mapping(address => bytes32) private _winnerHandles;
    address[] private _winnerHandleBidders;

    // FHEVM 0.9: Events for decryption flow
    event WinnerRevealRequested(bytes32 indexed highestBidHandle);
    event WinnerRevealed(address indexed winner, uint64 amount);

    IKMSVerifier private immutable _kmsVerifier;

    bool private _highestBidInitialized;

    constructor(uint256 biddingTime) {
        seller = msg.sender;
        biddingEnd = block.timestamp + biddingTime;
        // Note: highestBid is initialized lazily in bid() to avoid FHE call in constructor

        CoprocessorConfig memory cfg = ZamaConfig.getEthereumCoprocessorConfig();
        // Initialize FHE library with coprocessor config (required for input verification)
        FHE.setCoprocessor(cfg);
        _kmsVerifier = IKMSVerifier(cfg.KMSVerifierAddress);
    }

    /// @notice Submit an encrypted bid
    function bid(externalEuint64 encryptedAmount, bytes calldata inputProof) external {
        require(block.timestamp < biddingEnd, "Auction already ended");

        // Import encrypted amount with proof verification
        euint64 amount = FHE.fromExternal(encryptedAmount, inputProof);

        // Lazy initialize highestBid on first bid
        if (!_highestBidInitialized) {
            highestBid = FHE.asEuint64(0);
            _highestBidInitialized = true;
        }

        // Store bid and track bidder list once
        _bids[msg.sender] = amount;
        if (!_isBidder[msg.sender]) {
            _bidders.push(msg.sender);
            _isBidder[msg.sender] = true;
        }

        // Authorize contract to access the encrypted value
        FHE.allowThis(amount);
        // Authorize bidder to view their own bid
        FHE.allow(amount, msg.sender);

        // Update highest bid using FHE comparison (fail-closed)
        ebool isHigher = FHE.gt(amount, highestBid);
        euint64 newHighestBid = FHE.select(isHigher, amount, highestBid);

        // Authorize the new highest bid
        FHE.allowThis(newHighestBid);
        highestBid = newHighestBid;

        // Note: We cannot update highestBidder here without decryption
        // Winner will be determined at auction end
    }

    /// @notice Extend the bidding period (seller only)
    /// @param additionalTime Time to add in seconds
    function extendBidding(uint256 additionalTime) external {
        require(msg.sender == seller, "Only seller can extend");
        require(!ended, "Auction already ended");
        biddingEnd = block.timestamp + additionalTime;
    }

    /// @notice End the auction and reveal the winner only
    /// @dev Anyone can end the auction after bidding time expires
    function endAuction() external {
        require(block.timestamp >= biddingEnd, "Auction not yet ended");
        require(!ended, "Auction already ended");
        // Removed seller restriction - anyone can end auction after time expires

        ended = true;
    }

    /// @notice Get encrypted highest bid (only for winner + seller)
    function getHighestBid() external view returns (euint64) {
        require(ended, "Auction not ended");
        return highestBid;
    }

    /// @notice Get your own encrypted bid
    function getMyBid() external view returns (euint64) {
        return _bids[msg.sender];
    }

    /// @notice Get bidder count
    function getBidderCount() external view returns (uint256) {
        return _bidders.length;
    }

    /// @notice Get bidder address by index
    function getBidderAt(uint256 index) external view returns (address) {
        require(index < _bidders.length, "Index out of bounds");
        return _bidders[index];
    }

    /// @notice Request winner reveal (FHEVM 0.9 event-driven decryption)
    /// @dev Anyone can request reveal after auction ends
    function requestWinnerReveal() external {
        require(ended, "Auction not ended");
        require(!revealRequested, "Reveal already requested");
        // Removed seller restriction - anyone can request reveal

        // Mark as publicly decryptable (FHEVM 0.9)
        highestBid = FHE.makePubliclyDecryptable(highestBid);
        highestBidHandle = FHE.toBytes32(highestBid);

        // Reset any previous winner handles
        for (uint256 i = 0; i < _winnerHandleBidders.length; i++) {
            delete _winnerHandles[_winnerHandleBidders[i]];
        }
        delete _winnerHandleBidders;

        // Prepare equality handles for each bidder
        for (uint256 i = 0; i < _bidders.length; i++) {
            address bidder = _bidders[i];
            euint64 bidAmount = _bids[bidder];

            ebool isWinner = FHE.eq(bidAmount, highestBid);
            isWinner = FHE.makePubliclyDecryptable(isWinner);
            bytes32 handle = FHE.toBytes32(isWinner);

            _winnerHandles[bidder] = handle;
            _winnerHandleBidders.push(bidder);
        }

        emit WinnerRevealRequested(highestBidHandle);

        revealRequested = true;
    }

    /// @notice Resolve winner callback (FHEVM 0.9 proof verification)
    /// @dev Frontend calls this after decrypting via Relayer SDK
    /// @param cleartexts ABI-encoded decrypted values from Relayer SDK
    /// @param decryptionProof Proof from Relayer SDK publicDecrypt
    function resolveWinnerCallback(
        bytes memory cleartexts,
        bytes memory decryptionProof,
        address winner,
        bytes32 winnerHandle
    ) external {
        require(revealRequested, "Reveal not requested");
        require(!resolved, "Already resolved");
        require(winner != address(0), "Invalid winner");

        bytes32 storedHandle = _winnerHandles[winner];
        require(storedHandle != bytes32(0), "Winner not prepared");
        require(storedHandle == winnerHandle, "Handle mismatch");

        // Prepare handle list for verification
        bytes32[] memory handlesList = new bytes32[](2);
        handlesList[0] = highestBidHandle;
        handlesList[1] = winnerHandle;

        // Verify decryption proof (FHEVM 0.9 core security)
        require(
            _verifyDecryptionSignatures(handlesList, cleartexts, decryptionProof),
            "Invalid decryption proof"
        );

        // Decode the decrypted value
        (uint64 revealedBid, bool isWinner) = abi.decode(cleartexts, (uint64, bool));
        require(isWinner, "Winner mismatch");

        // Store revealed values
        highestBidder = winner;
        revealedHighestBid = revealedBid;
        resolved = true;

        for (uint256 i = 0; i < _winnerHandleBidders.length; i++) {
            delete _winnerHandles[_winnerHandleBidders[i]];
        }
        delete _winnerHandleBidders;

        emit WinnerRevealed(highestBidder, revealedBid);
    }

    /// @notice Get revealed highest bid (only after resolution)
    function getRevealedHighestBid() external view returns (uint64) {
        require(resolved, "Not yet resolved");
        return revealedHighestBid;
    }

    /// @notice Get decryptable equality handle for bidder
    function getWinnerHandle(address bidder) external view returns (bytes32) {
        require(revealRequested, "Reveal not requested");
        return _winnerHandles[bidder];
    }

    function _verifyDecryptionSignatures(
        bytes32[] memory handlesList,
        bytes memory cleartexts,
        bytes memory decryptionProof
    ) internal returns (bool) {
        uint256 signaturesOffset = 32 + cleartexts.length + 32;
        bytes memory decryptedResult = abi.encodePacked(cleartexts, signaturesOffset);

        return
            _kmsVerifier.verifyDecryptionEIP712KMSSignatures(
                handlesList,
                decryptedResult,
                decryptionProof
            );
    }
}
