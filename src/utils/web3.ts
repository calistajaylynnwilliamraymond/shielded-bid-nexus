/**
 * Web3 Integration Utilities
 * Handles wallet connection and contract interactions
 */

import { BrowserProvider, Contract, JsonRpcSigner, getAddress } from 'ethers';

// Contract ABI - matches ShieldedAuction.sol
// Note: externalEuint64 is bytes32, euint64 is bytes32
export const AUCTION_ABI = [
  'function seller() view returns (address)',
  'function biddingEnd() view returns (uint256)',
  'function ended() view returns (bool)',
  'function highestBidder() view returns (address)',
  'function revealRequested() view returns (bool)',
  'function resolved() view returns (bool)',
  'function getRevealedHighestBid() view returns (uint64)',
  'function bid(bytes32 encryptedAmount, bytes inputProof) external',
  'function endAuction() external',
  'function extendBidding(uint256 additionalTime) external',
  'function getHighestBid() view returns (bytes32)',
  'function getMyBid() view returns (bytes32)',
  'function getBidderCount() view returns (uint256)',
  'function getBidderAt(uint256 index) view returns (address)',
  'function requestWinnerReveal() external',
  'function resolveWinnerCallback(bytes cleartexts, bytes decryptionProof, address winner, bytes32 winnerHandle) external',
  'function getWinnerHandle(address bidder) view returns (bytes32)',
  'function highestBidHandle() view returns (bytes32)',
  'event WinnerRevealRequested(bytes32 indexed highestBidHandle)',
  'event WinnerRevealed(address indexed winner, uint64 amount)'
] as const;

// Sepolia network configuration
export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC_URL = 'https://ethereum-sepolia-rpc.publicnode.com';

/**
 * Check if MetaMask is installed
 */
export function isMetaMaskInstalled(): boolean {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
}

/**
 * Get Web3 provider
 */
export async function getProvider(): Promise<BrowserProvider> {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed. Please install MetaMask to use this dApp.');
  }

  return new BrowserProvider(window.ethereum);
}

/**
 * Connect wallet and request accounts
 */
export async function connectWallet(): Promise<string> {
  try {
    console.log('🔌 Starting wallet connection...');

    // Check MetaMask installation first
    if (!isMetaMaskInstalled()) {
      const error = new Error('MetaMask is not installed. Please install MetaMask to use this dApp.');
      console.error('❌', error.message);
      throw error;
    }

    console.log('✓ MetaMask detected');
    const provider = await getProvider();
    console.log('✓ Provider created');

    // Request account access
    console.log('📋 Requesting accounts...');
    const accounts = await provider.send('eth_requestAccounts', []);
    console.log('✓ Accounts received:', accounts.length);

    if (accounts.length === 0) {
      throw new Error('No accounts found. Please unlock MetaMask.');
    }

    const address = accounts[0];
    console.log('✓ Wallet connected:', address);

    return address;
  } catch (error: any) {
    console.error('❌ Failed to connect wallet:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      data: error.data
    });
    throw error;
  }
}

/**
 * Get current account address
 */
export async function getCurrentAccount(): Promise<string | null> {
  try {
    const provider = await getProvider();
    const accounts = await provider.send('eth_accounts', []);
    return accounts.length > 0 ? accounts[0] : null;
  } catch (error) {
    console.error('Failed to get current account:', error);
    return null;
  }
}

/**
 * Check and switch to Sepolia network
 */
export async function ensureSepoliaNetwork(): Promise<void> {
  const provider = await getProvider();
  const network = await provider.getNetwork();

  if (network.chainId !== BigInt(SEPOLIA_CHAIN_ID)) {
    console.log('Switching to Sepolia network...');

    try {
      await provider.send('wallet_switchEthereumChain', [
        { chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}` }
      ]);
      console.log('✓ Switched to Sepolia');
    } catch (error: any) {
      // Chain not added, try adding it
      if (error.code === 4902) {
        await provider.send('wallet_addEthereumChain', [
          {
            chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}`,
            chainName: 'Sepolia Testnet',
            nativeCurrency: {
              name: 'Sepolia ETH',
              symbol: 'ETH',
              decimals: 18
            },
            rpcUrls: [SEPOLIA_RPC_URL],
            blockExplorerUrls: ['https://sepolia.etherscan.io']
          }
        ]);
        console.log('✓ Sepolia network added and switched');
      } else {
        throw error;
      }
    }
  }
}

/**
 * Get signer (for write operations)
 */
export async function getSigner(): Promise<JsonRpcSigner> {
  const provider = await getProvider();
  return provider.getSigner();
}

/**
 * Create contract instance
 */
export async function getAuctionContract(
  contractAddress: string,
  withSigner = false
): Promise<Contract> {
  // Validate and format address
  const address = getAddress(contractAddress);

  if (withSigner) {
    const signer = await getSigner();
    return new Contract(address, AUCTION_ABI, signer);
  } else {
    const provider = await getProvider();
    return new Contract(address, AUCTION_ABI, provider);
  }
}

/**
 * Format error message from contract interaction
 */
export function formatContractError(error: any): string {
  if (error.reason) {
    return error.reason;
  }

  if (error.message) {
    // Extract readable message from error
    if (error.message.includes('user rejected')) {
      return 'Transaction was rejected by user';
    }
    if (error.message.includes('insufficient funds')) {
      return 'Insufficient funds for transaction';
    }
    return error.message;
  }

  return 'An unknown error occurred';
}

/**
 * Listen for account changes
 */
export function onAccountsChanged(callback: (accounts: string[]) => void): void {
  if (isMetaMaskInstalled()) {
    window.ethereum.on('accountsChanged', callback);
  }
}

/**
 * Listen for network changes
 */
export function onChainChanged(callback: (chainId: string) => void): void {
  if (isMetaMaskInstalled()) {
    window.ethereum.on('chainChanged', callback);
  }
}

/**
 * Remove event listeners
 */
export function removeWeb3Listeners(): void {
  if (isMetaMaskInstalled()) {
    window.ethereum.removeAllListeners('accountsChanged');
    window.ethereum.removeAllListeners('chainChanged');
  }
}

// Type declarations for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
      removeAllListeners: (event: string) => void;
    };
  }
}
