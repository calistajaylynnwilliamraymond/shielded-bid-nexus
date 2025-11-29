import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { AuctionDashboard } from "@/components/AuctionDashboard";
import { BidSubmissionForm } from "@/components/BidSubmissionForm";
import { BidderHistory } from "@/components/BidderHistory";
import { AuctionActions } from "@/components/AuctionActions";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      
      <main className="container mx-auto px-4 py-12 space-y-12">
        <section id="live-auction">
          <h2 className="text-3xl font-bold mb-8 text-center">Live Auction</h2>
          <AuctionDashboard />
        </section>

        <section id="bid-section" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <BidSubmissionForm />
          <BidderHistory />
        </section>

        <section id="management">
          <h2 className="text-3xl font-bold mb-8 text-center">Auction Management</h2>
          <AuctionActions />
        </section>
      </main>

      <footer className="border-t border-border/50 mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2024 ShieldedAuctionHub. Powered by Fully Homomorphic Encryption.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
