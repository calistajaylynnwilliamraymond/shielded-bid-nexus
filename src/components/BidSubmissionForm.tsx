import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Lock, Send, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuctionContext } from "@/contexts/AuctionContext";

export const BidSubmissionForm = () => {
  const [bidAmount, setBidAmount] = useState("");
  const { toast } = useToast();

  const {
    account,
    isConnecting,
    isSubmitting,
    connect,
    submitBid,
    isActive
  } = useAuctionContext();

  const handleConnect = async () => {
    console.log('🖱️ Connect button clicked');
    try {
      console.log('📞 Calling connect()...');
      await connect();
      console.log('✅ Connect completed');
    } catch (error) {
      console.log('⚠️ Connect error caught in handleConnect:', error);
      // Error is already handled in the hook
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid bid amount greater than 0",
        variant: "destructive",
      });
      return;
    }

    const success = await submitBid(bidAmount);

    if (success) {
      setBidAmount("");
    }
  };

  return (
    <Card className="p-8 gradient-card border-border/50 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/10">
          <Lock className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Submit Encrypted Bid</h2>
          <p className="text-sm text-muted-foreground">Your bid will be encrypted using FHE before submission</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="bidAmount">Bid Amount (ETH)</Label>
          <div className="relative">
            <Input
              id="bidAmount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              className="text-lg h-12 pr-16"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">
              ETH
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Minimum bid: 0.01 ETH
          </p>
        </div>

        <div className="p-4 rounded-lg bg-accent/10 border border-accent/20 space-y-2">
          <h4 className="text-sm font-semibold text-accent">Encryption Process</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Your bid will be encrypted locally using FHE</li>
            <li>• Zero-knowledge proof will be generated</li>
            <li>• Encrypted data will be submitted to smart contract</li>
            <li>• Your bid remains private until auction ends</li>
          </ul>
        </div>

        {!account ? (
          <Button
            type="button"
            variant="hero"
            size="lg"
            className="w-full"
            onClick={handleConnect}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>Connecting...</>
            ) : (
              <>
                <Wallet className="w-4 h-4" />
                Connect Wallet
              </>
            )}
          </Button>
        ) : (
          <Button
            type="submit"
            variant="hero"
            size="lg"
            className="w-full"
            disabled={isSubmitting || !isActive()}
          >
            {isSubmitting ? (
              <>Processing Encryption...</>
            ) : !isActive() ? (
              <>Auction Ended</>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Encrypted Bid
              </>
            )}
          </Button>
        )}

        {account && (
          <p className="text-xs text-center text-muted-foreground">
            Connected: {account.slice(0, 6)}...{account.slice(-4)}
          </p>
        )}
      </form>
    </Card>
  );
};
