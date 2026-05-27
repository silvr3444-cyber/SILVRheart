import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetProfileStats } from "@workspace/api-client-react";
import { ArrowRight, Compass, Heart, Users } from "lucide-react";

export default function Home() {
  const { data: stats } = useGetProfileStats({ query: { enabled: true } });

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Hero Section */}
      <div className="relative bg-card overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, hsl(var(--primary)) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-32 relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 border border-primary/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Join thousands of others
          </div>
          
          <h1 className="text-6xl md:text-8xl font-display font-bold text-foreground tracking-tight mb-6 leading-tight">
            Find Your <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Vibe</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 font-medium">
            The premium space for African youth to connect, match, and share their world.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/profile/edit">
              <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/20 group">
                Create Profile
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/discover">
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full border-2 hover:bg-muted">
                Start Discovering
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-background py-16 border-y border-border">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border">
            <div className="text-center px-4">
              <div className="text-4xl font-display font-bold text-foreground mb-2">10k+</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Active Users</div>
            </div>
            <div className="text-center px-4">
              <div className="text-4xl font-display font-bold text-primary mb-2">
                {stats?.totalMatches || "5k"}+
              </div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Matches Made</div>
            </div>
            <div className="text-center px-4">
              <div className="text-4xl font-display font-bold text-secondary mb-2">
                {stats?.totalMessages || "50k"}+
              </div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Messages Sent</div>
            </div>
            <div className="text-center px-4">
              <div className="text-4xl font-display font-bold text-foreground mb-2">3</div>
              <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Major Cities</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-24 max-w-5xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-card p-8 rounded-[2rem] border border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 text-primary">
              <Compass size={28} />
            </div>
            <h3 className="text-xl font-bold font-display mb-3">Discover Profiles</h3>
            <p className="text-muted-foreground leading-relaxed">
              Swipe through curated profiles based on your city and current mood. Find people who match your energy.
            </p>
          </div>
          <div className="bg-card p-8 rounded-[2rem] border border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-secondary/10 rounded-2xl flex items-center justify-center mb-6 text-secondary">
              <Heart size={28} />
            </div>
            <h3 className="text-xl font-bold font-display mb-3">AI Chemistry</h3>
            <p className="text-muted-foreground leading-relaxed">
              Our smart matching system analyzes compatibility and gives you a chemistry score and conversation starters.
            </p>
          </div>
          <div className="bg-card p-8 rounded-[2rem] border border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6 text-destructive">
              <Users size={28} />
            </div>
            <h3 className="text-xl font-bold font-display mb-3">Social Feed</h3>
            <p className="text-muted-foreground leading-relaxed">
              More than just dating. See what's trending in your community, share updates, and join the conversation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
