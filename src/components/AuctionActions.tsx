import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Gavel, Eye, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export const AuctionActions = () => {
  const [isEnding, setIsEnding] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [winningBid, setWinningBid] = useState<string | null>(null);
  const { toast } = useToast();
  
  const isSeller = true; // This would come from wallet connection
  const auctionEnded = false; // This would come from contract state

  const handleEndAuction = async () => {
    setIsEnding(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast({
      title: "Auction Ended",
      description: "The auction has been successfully closed",
    });
    setIsEnding(false);
  };

  const handleRevealWinner = async () => {
    setIsRevealing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate FHE decryption
    setWinningBid("2.45 ETH");
    
    toast({
      title: "Winner Revealed",
      description: "The highest bid has been decrypted",
    });
    setIsRevealing(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* End Auction Card */}
      <Card className="p-8 gradient-card border-border/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-destructive/10">
            <Gavel className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h2 className="text-xl font-bold">End Auction</h2>
            <p className="text-sm text-muted-foreground">Close bidding and finalize auction</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/50 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Seller Status</span>
              <Badge variant={isSeller ? "default" : "secondary"}>
                {isSeller ? "Authorized" : "Not Authorized"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Auction State</span>
              <Badge variant={auctionEnded ? "destructive" : "default"}>
                {auctionEnded ? "Ended" : "Active"}
              </Badge>
            </div>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="lg"
                className="w-full"
                disabled={!isSeller || auctionEnded}
              >
                <Gavel className="w-4 h-4" />
                End Auction
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>End Auction Confirmation</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will close the bidding period and finalize the auction. 
                  No more bids will be accepted after this point.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleEndAuction} disabled={isEnding}>
                  {isEnding ? "Ending..." : "Confirm End"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Card>

      {/* Winner Disclosure Card */}
      <Card className="p-8 gradient-card border-border/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-accent/10">
            <Crown className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Winner Disclosure</h2>
            <p className="text-sm text-muted-foreground">Reveal and decrypt winning bid</p>
          </div>
        </div>

        <div className="space-y-4">
          {winningBid ? (
            <div className="p-6 rounded-lg gradient-primary text-center">
              <div className="text-sm font-semibold mb-2 text-background/80">Winning Bid</div>
              <div className="text-3xl font-bold text-background mb-2">{winningBid}</div>
              <div className="text-xs text-background/70 font-mono">Winner: 0x8f3a...9b2c</div>
            </div>
          ) : (
            <div className="p-6 rounded-lg bg-muted/50 border border-border/50 text-center">
              <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Winning bid will be revealed after auction ends
              </p>
            </div>
          )}

          <Button
            variant="accent"
            size="lg"
            className="w-full"
            onClick={handleRevealWinner}
            disabled={!auctionEnded || isRevealing}
          >
            {isRevealing ? (
              <>Decrypting...</>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                Reveal Winning Bid
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};
