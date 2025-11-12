import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, Check, X } from "lucide-react";

export const BidderHistory = () => {
  const bidHistory = [
    { id: 1, timestamp: "2024-01-15 14:23:45", status: "confirmed", txHash: "0x1a2b3c..." },
    { id: 2, timestamp: "2024-01-15 10:15:30", status: "confirmed", txHash: "0x4d5e6f..." },
  ];

  const hasBids = bidHistory.length > 0;

  return (
    <Card className="p-8 gradient-card border-border/50 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-accent/10">
          <History className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Your Bid History</h2>
          <p className="text-sm text-muted-foreground">Track your submitted bids for this auction</p>
        </div>
      </div>

      {hasBids ? (
        <div className="space-y-3">
          {bidHistory.map((bid) => (
            <div
              key={bid.id}
              className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border/50 hover:border-primary/50 transition-smooth"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Check className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="font-mono text-sm">{bid.timestamp}</div>
                  <div className="text-xs text-muted-foreground">Tx: {bid.txHash}</div>
                </div>
              </div>
              <Badge variant="default" className="bg-primary/20 text-primary">
                Confirmed
              </Badge>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 space-y-4">
          <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
            <X className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-semibold mb-2">No Bids Yet</h3>
            <p className="text-sm text-muted-foreground">
              Submit your first encrypted bid to see it appear here
            </p>
          </div>
        </div>
      )}
    </Card>
  );
};
