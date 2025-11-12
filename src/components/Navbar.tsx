import { Button } from "@/components/ui/button";
import { Shield, Wallet } from "lucide-react";

export const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg gradient-primary">
              <Shield className="w-5 h-5 text-background" />
            </div>
            <span className="text-xl font-bold">ShieldedAuctionHub</span>
          </div>

          <Button variant="hero" size="default">
            <Wallet className="w-4 h-4" />
            Connect Wallet
          </Button>
        </div>
      </div>
    </nav>
  );
};
