import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, User, Trophy, AlertCircle, CheckCircle, Eye } from "lucide-react";
import { useAuctionContext } from "@/contexts/AuctionContext";
import { formatEther } from "ethers";

export const AuctionDashboard = () => {
  const { auctionInfo, account, loadAuctionInfo, requestReveal } = useAuctionContext();
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isRevealing, setIsRevealing] = useState(false);

  // Load auction info on mount
  useEffect(() => {
    loadAuctionInfo().catch(console.error);

    // Refresh every 30 seconds
    const interval = setInterval(() => {
      loadAuctionInfo().catch(console.error);
    }, 30000);

    return () => clearInterval(interval);
  }, [loadAuctionInfo]);

  // Calculate time remaining
  useEffect(() => {
    if (!auctionInfo) return;

    const calculateRemaining = () => {
      const now = Math.floor(Date.now() / 1000);
      const endTime = Number(auctionInfo.biddingEnd);
      const remaining = Math.max(0, endTime - now);
      setTimeRemaining(remaining);
    };

    calculateRemaining();
    const timer = setInterval(calculateRemaining, 1000);

    return () => clearInterval(timer);
  }, [auctionInfo]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const auctionEnded = auctionInfo?.ended || timeRemaining === 0;

  const formatAddress = (addr: string) => {
    if (!addr || addr === "0x0000000000000000000000000000000000000000") return "N/A";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Countdown Timer */}
      <Card className="p-6 gradient-card border-border/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-5 h-5 text-accent" />
          <h3 className="font-semibold">Time Remaining</h3>
        </div>
        <div className="text-center">
          {auctionInfo ? (
            <>
              <div className={`text-4xl font-mono font-bold mb-2 ${auctionEnded ? 'text-destructive' : 'text-accent animate-glow'}`}>
                {formatTime(timeRemaining)}
              </div>
              <Badge variant={auctionEnded ? "destructive" : "default"} className="mt-2">
                {auctionEnded ? "Auction Ended" : "Auction Live"}
              </Badge>
            </>
          ) : (
            <div className="text-muted-foreground">Loading...</div>
          )}
        </div>
      </Card>

      {/* Auction Status */}
      <Card className="p-6 gradient-card border-border/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <Trophy className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Auction Status</h3>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Seller</span>
            <span className="text-sm font-mono">
              {auctionInfo ? formatAddress(auctionInfo.seller) : "Loading..."}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Current Leader</span>
            <span className="text-sm font-mono text-accent">
              {auctionInfo ? formatAddress(auctionInfo.highestBidder) : "Loading..."}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total Bids</span>
            <span className="text-sm font-semibold">
              {auctionInfo ? `${auctionInfo.bidderCount} bid${auctionInfo.bidderCount !== 1 ? 's' : ''}` : "Loading..."}
            </span>
          </div>

          {/* FHEVM 0.9: Reveal Status */}
          {auctionInfo?.ended && (
            <div className="pt-3 border-t border-border/50">
              {auctionInfo.resolved ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-accent">
                    <CheckCircle className="w-4 h-4" />
                    <span>Winner Revealed</span>
                  </div>
                  <div className="text-lg font-bold text-accent">
                    {formatEther(auctionInfo.revealedHighestBid)} ETH
                  </div>
                </div>
              ) : auctionInfo.revealRequested ? (
                <Badge variant="secondary">Decryption in progress...</Badge>
              ) : account ? (
                <Button
                  onClick={async () => {
                    setIsRevealing(true);
                    await requestReveal();
                    setIsRevealing(false);
                  }}
                  disabled={isRevealing}
                  size="sm"
                  className="w-full"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {isRevealing ? "Revealing..." : "Reveal Winner"}
                </Button>
              ) : (
                <Badge variant="outline">Connect wallet to reveal</Badge>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Your Status */}
      <Card className="p-6 gradient-card border-border/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <User className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Your Participation</h3>
        </div>
        <div className="space-y-3">
          {!account ? (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
              <AlertCircle className="w-4 h-4 text-primary" />
              <span className="text-sm">Wallet not connected</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-accent/10 border border-accent/20">
              <CheckCircle className="w-4 h-4 text-accent" />
              <span className="text-sm">Ready to bid</span>
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            {!account
              ? "Connect your wallet to participate"
              : "Your bid will be encrypted using FHE"
            }
          </div>
        </div>
      </Card>
    </div>
  );
};
