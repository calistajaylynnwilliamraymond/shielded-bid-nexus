import { Button } from "@/components/ui/button";
import { Shield, Wallet } from "lucide-react";
import { useAuctionContext } from "@/contexts/AuctionContext";

export const Navbar = () => {
  const { account, isConnecting, connect } = useAuctionContext();

  const handleConnect = async () => {
    console.log('🖱️ Navbar: Connect button clicked');
    try {
      await connect();
    } catch (error) {
      console.error('⚠️ Navbar: Connect error:', error);
      // Error is already handled in the hook with toast
    }
  };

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

          <Button
            variant="hero"
            size="default"
            onClick={handleConnect}
            disabled={isConnecting || !!account}
          >
            <Wallet className="w-4 h-4" />
            {isConnecting ? 'Connecting...' : account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Connect Wallet'}
          </Button>
        </div>
      </div>
    </nav>
  );
};
