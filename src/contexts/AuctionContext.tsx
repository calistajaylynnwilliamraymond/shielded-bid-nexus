/**
 * Auction Context - Shared state for wallet and auction
 * Provides a single source of truth for wallet connection and auction data
 */

import { createContext, useContext, ReactNode } from 'react';
import { useAuction } from '@/hooks/useAuction';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";

// Create context with the same shape as useAuction hook
const AuctionContext = createContext<ReturnType<typeof useAuction> | null>(null);

/**
 * Provider component that wraps the app and provides auction state
 */
export function AuctionProvider({ children }: { children: ReactNode }) {
  const auctionState = useAuction(CONTRACT_ADDRESS);

  return (
    <AuctionContext.Provider value={auctionState}>
      {children}
    </AuctionContext.Provider>
  );
}

/**
 * Hook to access auction context
 * Must be used within AuctionProvider
 */
export function useAuctionContext() {
  const context = useContext(AuctionContext);

  if (!context) {
    throw new Error('useAuctionContext must be used within AuctionProvider');
  }

  return context;
}
