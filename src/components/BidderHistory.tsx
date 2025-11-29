import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, Shield } from "lucide-react";
import { useAuctionContext } from "@/contexts/AuctionContext";

export const BidderHistory = () => {
  const { account, auctionInfo } = useAuctionContext();

  const formatAddress = (addr?: string | null) => {
    if (!addr) return "Not Connected";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <Card className="p-8 gradient-card border-border/50 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-accent/10">
          <History className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Bid Activity</h2>
          <p className="text-sm text-muted-foreground">Your bids remain fully encrypted on-chain</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-secondary/40 border border-border/40 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Connected wallet</p>
            <p className="font-mono text-sm">{formatAddress(account)}</p>
          </div>
          <Badge variant={account ? "default" : "secondary"}>
            {account ? "Ready" : "Disconnected"}
          </Badge>
        </div>

        <div className="p-4 rounded-lg bg-secondary/40 border border-border/40">
          <p className="text-xs text-muted-foreground mb-1">Total encrypted bids</p>
          <p className="text-2xl font-bold">{auctionInfo ? auctionInfo.bidderCount : '--'}</p>
          <p className="text-xs text-muted-foreground">Every submission is stored as ciphertext via FHE</p>
        </div>

        <div className="p-4 rounded-lg bg-accent/10 border border-accent/20 flex items-center gap-3">
          <Shield className="w-5 h-5 text-accent" />
          <div className="text-sm text-muted-foreground">
            Your bid details can only be revealed after the seller triggers the FHE decryption flow. Until then, even the contract owner cannot read your amount.
          </div>
        </div>
      </div>
    </Card>
  );
};
