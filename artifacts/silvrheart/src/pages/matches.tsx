import { useListMatches } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Sparkles, MessageCircle } from "lucide-react";

export default function Matches() {
  const currentProfileId = 1; // Simulated logged-in user
  const { data: matches, isLoading } = useListMatches({ profileId: currentProfileId });

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto w-full space-y-4">
        <h1 className="text-3xl font-display font-bold mb-6">Matches</h1>
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4 flex items-center gap-4">
            <Skeleton className="w-16 h-16 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto w-full">
      <h1 className="text-3xl font-display font-bold mb-6 text-foreground">Matches</h1>

      {!matches?.length ? (
        <div className="text-center p-12 bg-card rounded-3xl border border-border shadow-sm">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="text-muted-foreground w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">No matches yet</h3>
          <p className="text-muted-foreground mb-6">Keep exploring to find your vibe.</p>
          <Link href="/discover" className="text-primary font-medium hover:underline">
            Go to Discover
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => {
            const partner = match.profileA.id === currentProfileId ? match.profileB : match.profileA;
            return (
              <Link key={match.id} href={`/chat/${match.id}`}>
                <Card className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors cursor-pointer border-border shadow-sm group">
                  <div className="relative">
                    <img
                      src={partner.photoUrl || "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=150&q=80"}
                      alt={partner.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-transparent group-hover:border-primary transition-colors"
                    />
                    {partner.isOnline && (
                      <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-card rounded-full" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-lg truncate">{partner.name}</h3>
                      {match.lastMessageAt && (
                        <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                          {formatDistanceToNow(new Date(match.lastMessageAt), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground truncate">
                      {match.lastMessage ? (
                        <>
                          <MessageCircle size={14} className="shrink-0" />
                          <span className="truncate">{match.lastMessage}</span>
                        </>
                      ) : (
                        <span className="italic text-primary/70">New match! Say hello.</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center px-2">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary/20 text-secondary-foreground font-bold">
                      {match.chemistryScore}
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground mt-1">Chem</span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
