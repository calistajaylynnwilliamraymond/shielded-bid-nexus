import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User, Trophy, AlertCircle } from "lucide-react";

export const AuctionDashboard = () => {
  const [timeRemaining, setTimeRemaining] = useState(3600); // 1 hour in seconds
  const [auctionEnded, setAuctionEnded] = useState(false);

  useEffect(() => {
    if (timeRemaining <= 0) {
      setAuctionEnded(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          setAuctionEnded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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
          <div className={`text-4xl font-mono font-bold mb-2 ${auctionEnded ? 'text-destructive' : 'text-accent animate-glow'}`}>
            {formatTime(timeRemaining)}
          </div>
          <Badge variant={auctionEnded ? "destructive" : "default"} className="mt-2">
            {auctionEnded ? "Auction Ended" : "Auction Live"}
          </Badge>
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
            <span className="text-sm font-mono">0x742d...4e89</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Current Leader</span>
            <span className="text-sm font-mono text-accent">0x8f3a...9b2c</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total Bids</span>
            <span className="text-sm font-semibold">7 bids</span>
          </div>
        </div>
      </Card>

      {/* Your Status */}
      <Card className="p-6 gradient-card border-border/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <User className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Your Participation</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
            <AlertCircle className="w-4 h-4 text-primary" />
            <span className="text-sm">You have not placed a bid yet</span>
          </div>
          <div className="text-xs text-muted-foreground">
            Connect your wallet and submit an encrypted bid to participate
          </div>
        </div>
      </Card>
    </div>
  );
};
