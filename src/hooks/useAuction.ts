/**
 * Custom hook for auction interactions
 * Combines FHE encryption with contract calls
 */

import { useState, useCallback } from 'react';
import { parseEther, ZeroHash } from 'ethers';
import { initializeFHE, encryptUint64, decryptMultiple } from '@/utils/fhe';
import {
  connectWallet,
  getAuctionContract,
  ensureSepoliaNetwork,
  formatContractError,
  getCurrentAccount
} from '@/utils/web3';
import { toast } from '@/hooks/use-toast';

interface AuctionInfo {
  seller: string;
  biddingEnd: bigint;
  ended: boolean;
  highestBidder: string;
  bidderCount: number;
  // FHEVM 0.9 reveal state
  revealRequested: boolean;
  resolved: boolean;
  revealedHighestBid: bigint;
}

export function useAuction(contractAddress: string) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [auctionInfo, setAuctionInfo] = useState<AuctionInfo | null>(null);

  /**
   * Connect wallet
   */
  const connect = useCallback(async () => {
    console.log('🎯 useAuction.connect() called');
    try {
      setIsConnecting(true);
      console.log('⏳ isConnecting set to true');

      // Ensure we're on Sepolia
      console.log('🌐 Checking network...');
      await ensureSepoliaNetwork();
      console.log('✓ Network check complete');

      // Connect wallet
      console.log('👛 Connecting wallet...');
      const address = await connectWallet();
      setAccount(address);
      console.log('✓ Account set:', address);

      toast({
        title: 'Wallet Connected',
        description: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
      });

      return address;
    } catch (error: any) {
      console.error('❌ Connection failed:', error);
      toast({
        title: 'Connection Failed',
        description: formatContractError(error),
        variant: 'destructive',
      });
      throw error;
    } finally {
      setIsConnecting(false);
      console.log('✓ isConnecting set to false');
    }
  }, []);

  /**
   * Load auction information
   */
  const loadAuctionInfo = useCallback(async () => {
    // Skip if contract address not configured
    if (!contractAddress || contractAddress === '0x0000000000000000000000000000000000000000') {
      console.warn('⚠️ Contract address not configured. Please deploy contract and update .env');
      return null;
    }

    try {
      const contract = await getAuctionContract(contractAddress, false);

      const [seller, biddingEnd, ended, highestBidder, bidderCount, revealRequested, resolved] = await Promise.all([
        contract.seller(),
        contract.biddingEnd(),
        contract.ended(),
        contract.highestBidder(),
        contract.getBidderCount(),
        contract.revealRequested(),
        contract.resolved(),
      ]);

      const revealedHighestBid = resolved ? await contract.getRevealedHighestBid() : 0n;

      const info: AuctionInfo = {
        seller,
        biddingEnd,
        ended,
        highestBidder,
        bidderCount: Number(bidderCount),
        revealRequested,
        resolved,
        revealedHighestBid,
      };

      setAuctionInfo(info);
      return info;
    } catch (error: any) {
      console.error('❌ Failed to load auction info:', error);

      // Provide helpful error messages
      if (error.code === 'BAD_DATA') {
        console.error('💡 Contract not found. Please deploy the contract first.');
      } else if (error.code === 'NETWORK_ERROR') {
        console.error('💡 Network error. Check your internet connection.');
      }

      // Don't throw, just return null to allow UI to render
      return null;
    }
  }, [contractAddress]);

  /**
   * Submit encrypted bid
   */
  const submitBid = useCallback(async (bidAmountEth: string) => {
    try {
      setIsSubmitting(true);

      // Step 1: Ensure wallet is connected
      let userAddress = account;
      if (!userAddress) {
        userAddress = await getCurrentAccount();
        if (!userAddress) {
          userAddress = await connect();
        }
      }

      // Step 2: Validate bid amount
      const bidAmount = parseEther(bidAmountEth);
      if (bidAmount <= 0n) {
        throw new Error('Bid amount must be greater than 0');
      }

      toast({
        title: 'Encrypting bid...',
        description: 'Please wait while we encrypt your bid amount',
      });

      // Step 3: Initialize FHE and encrypt the bid amount
      await initializeFHE();

      const { handle, proof } = await encryptUint64(
        bidAmount,
        contractAddress,
        userAddress
      );

      // Convert Uint8Array handle to bytes32 hex string (pad to 32 bytes)
      const handleHex = '0x' + Array.from(handle).map(b => b.toString(16).padStart(2, '0')).join('').padStart(64, '0');
      console.log('📦 Encrypted handle:', handleHex, 'length:', handle.length);
      console.log('📦 Proof length:', proof.length);

      toast({
        title: 'Submitting bid...',
        description: 'Please confirm the transaction in MetaMask',
      });

      // Step 4: Submit bid to contract
      const contract = await getAuctionContract(contractAddress, true);

      const tx = await contract.bid(handleHex, proof);

      toast({
        title: 'Transaction sent',
        description: 'Waiting for confirmation...',
      });

      // Step 5: Wait for confirmation
      await tx.wait();

      toast({
        title: 'Bid submitted successfully!',
        description: `Your bid of ${bidAmountEth} ETH has been recorded`,
      });

      // Reload auction info
      await loadAuctionInfo();

      return true;
    } catch (error: any) {
      console.error('Bid submission failed:', error);

      toast({
        title: 'Bid submission failed',
        description: formatContractError(error),
        variant: 'destructive',
      });

      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [account, contractAddress, connect, loadAuctionInfo]);

  /**
   * End auction (seller only)
   */
  const endAuction = useCallback(async () => {
    try {
      const contract = await getAuctionContract(contractAddress, true);

      toast({
        title: 'Ending auction...',
        description: 'Please confirm the transaction',
      });

      const tx = await contract.endAuction();
      await tx.wait();

      toast({
        title: 'Auction ended',
        description: 'The auction has been successfully closed',
      });

      await loadAuctionInfo();
      return true;
    } catch (error: any) {
      toast({
        title: 'Failed to end auction',
        description: formatContractError(error),
        variant: 'destructive',
      });
      return false;
    }
  }, [contractAddress, loadAuctionInfo]);

  /**
   * Check if current user is seller
   */
  const isSeller = useCallback(() => {
    if (!account || !auctionInfo) return false;
    return account.toLowerCase() === auctionInfo.seller.toLowerCase();
  }, [account, auctionInfo]);

  /**
   * Check if auction is active
   */
  const isActive = useCallback(() => {
    if (!auctionInfo) return false;
    const now = BigInt(Math.floor(Date.now() / 1000));
    return !auctionInfo.ended && now < auctionInfo.biddingEnd;
  }, [auctionInfo]);

  /**
   * FHEVM 0.9: Request winner reveal (seller only)
   * Step 1 of event-driven decryption
   */
  const requestReveal = useCallback(async () => {
    try {
      const contract = await getAuctionContract(contractAddress, true);

      toast({
        title: 'Requesting reveal...',
        description: 'Marking highest bid as publicly decryptable',
      });

      const tx = await contract.requestWinnerReveal();
      await tx.wait();

      toast({
        title: 'Reveal requested',
        description: 'Preparing decryptable handles...',
      });

      const highestBidHandle = await contract.highestBidHandle();
      if (!highestBidHandle || highestBidHandle === ZeroHash) {
        throw new Error('Highest bid handle not prepared');
      }

      const bidderCount = Number(await contract.getBidderCount());
      if (bidderCount === 0) {
        throw new Error('No bidders available for reveal');
      }

      let revealedValue: bigint | null = null;
      let winnerAddress: string | null = null;
      let winnerHandle: string | null = null;
      let cleartexts: string | null = null;
      let decryptionProof: string | null = null;

      for (let i = 0; i < bidderCount; i++) {
        const bidder = await contract.getBidderAt(i);
        const handle: string = await contract.getWinnerHandle(bidder);

        if (!handle || handle === ZeroHash) {
          continue;
        }

        const result = await decryptMultiple(contractAddress, [highestBidHandle, handle]);
        revealedValue = result.values[0];

        if (result.values[1] === 1n) {
          winnerAddress = bidder;
          winnerHandle = handle;
          cleartexts = result.cleartexts;
          decryptionProof = result.decryptionProof;
          break;
        }
      }

      if (!winnerAddress || !winnerHandle || !cleartexts || !decryptionProof || revealedValue === null) {
        throw new Error('Unable to determine winner from decrypted data');
      }

      toast({
        title: 'Submitting proof...',
        description: 'Verifying decryption and resolving winner',
      });

      const callbackTx = await contract.resolveWinnerCallback(
        cleartexts,
        decryptionProof,
        winnerAddress,
        winnerHandle
      );
      await callbackTx.wait();

      toast({
        title: 'Winner revealed!',
        description: `Highest bid: ${revealedValue.toString()} wei`,
      });

      await loadAuctionInfo();
      return true;
    } catch (error: any) {
      console.error('Reveal failed:', error);
      toast({
        title: 'Reveal failed',
        description: formatContractError(error),
        variant: 'destructive',
      });
      return false;
    }
  }, [contractAddress, loadAuctionInfo]);

  return {
    // State
    account,
    isConnecting,
    isSubmitting,
    auctionInfo,

    // Actions
    connect,
    loadAuctionInfo,
    submitBid,
    endAuction,
    requestReveal, // FHEVM 0.9

    // Helpers
    isSeller,
    isActive,
  };
}
