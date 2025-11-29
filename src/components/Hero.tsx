import { Shield, Lock, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Hero = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center gradient-hero overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>

      <div className="container relative z-10 px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Icon badges */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div className="p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <Lock className="w-6 h-6 text-accent" />
            </div>
            <div className="p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <Eye className="w-6 h-6 text-primary" />
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            <span className="bg-clip-text text-transparent gradient-primary">
              ShieldedAuctionHub
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Private, secure, and encrypted auctions powered by Fully Homomorphic Encryption. 
            Bid with confidence, knowing your offers remain completely confidential.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <Button
              variant="hero"
              size="lg"
              className="min-w-[200px]"
              onClick={() => {
                document.getElementById('live-auction')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              View Active Auction
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="min-w-[200px]"
              onClick={() => {
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Learn More
            </Button>
          </div>

          {/* Feature highlights */}
          <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 max-w-3xl mx-auto">
            <div className="p-6 rounded-xl gradient-card backdrop-blur-sm border border-border/50 transition-smooth hover:border-primary/50">
              <Shield className="w-8 h-8 text-primary mb-3 mx-auto" />
              <h3 className="font-semibold mb-2">Fully Encrypted</h3>
              <p className="text-sm text-muted-foreground">
                All bids are encrypted end-to-end using FHE technology
              </p>
            </div>
            <div className="p-6 rounded-xl gradient-card backdrop-blur-sm border border-border/50 transition-smooth hover:border-accent/50">
              <Lock className="w-8 h-8 text-accent mb-3 mx-auto" />
              <h3 className="font-semibold mb-2">Privacy First</h3>
              <p className="text-sm text-muted-foreground">
                Your bid amounts remain hidden until auction ends
              </p>
            </div>
            <div className="p-6 rounded-xl gradient-card backdrop-blur-sm border border-border/50 transition-smooth hover:border-primary/50">
              <Eye className="w-8 h-8 text-primary mb-3 mx-auto" />
              <h3 className="font-semibold mb-2">Transparent Process</h3>
              <p className="text-sm text-muted-foreground">
                Verifiable on-chain while maintaining confidentiality
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
