import { useRoute } from "wouter";
import { useGetProfile, useGetProfileStats } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Activity, MessageSquare, Heart } from "lucide-react";
import { format } from "date-fns";

export default function ProfileDetail() {
  const [, params] = useRoute("/profile/:id");
  const profileId = Number(params?.id);

  const { data: profile, isLoading } = useGetProfile(profileId, {
    query: { enabled: !!profileId }
  });

  const { data: stats } = useGetProfileStats({
    query: { enabled: profileId === 1 } // Only show stats for current user
  });

  if (isLoading || !profile) {
    return <div className="p-8 text-center text-muted-foreground">Loading profile...</div>;
  }

  const isCurrentUser = profileId === 1;

  return (
    <div className="flex-1 flex flex-col p-4 md:p-6 max-w-3xl mx-auto w-full pb-24">
      <div className="relative rounded-3xl overflow-hidden h-[300px] md:h-[400px] mb-8 bg-muted border border-border shadow-lg">
        <img 
          src={profile.photoUrl || "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=800&q=80"} 
          alt={profile.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 md:p-8 text-white w-full">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-2">
                {profile.name}, {profile.age}
              </h1>
              <div className="flex items-center gap-2 text-white/80">
                <MapPin size={18} />
                <span>{profile.city}</span>
              </div>
            </div>
            {profile.isOnline && (
              <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-0 backdrop-blur-md">
                Online
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="p-6 rounded-3xl border-border bg-card shadow-sm">
            <h2 className="text-xl font-display font-bold mb-4">About</h2>
            <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
              {profile.bio || "No bio yet."}
            </p>
          </Card>

          <Card className="p-6 rounded-3xl border-border bg-card shadow-sm">
            <h2 className="text-xl font-display font-bold mb-4">Vibe & Hobbies</h2>
            <div className="mb-6">
              <div className="text-sm text-muted-foreground mb-2">Current Mood</div>
              <Badge className="bg-primary/10 text-primary border-0 hover:bg-primary/20 text-sm px-4 py-1">
                {profile.mood}
              </Badge>
            </div>
            
            <div>
              <div className="text-sm text-muted-foreground mb-2">Interests</div>
              <div className="flex flex-wrap gap-2">
                {profile.hobbies.map(hobby => (
                  <Badge key={hobby} variant="outline" className="px-3 py-1 border-border bg-muted/30">
                    {hobby}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 rounded-3xl border-border bg-card shadow-sm">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Activity size={18} className="text-muted-foreground" />
              Info
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-muted-foreground text-sm">Joined</span>
                <span className="font-medium text-sm">{format(new Date(profile.createdAt), "MMM yyyy")}</span>
              </div>
            </div>
          </Card>

          {isCurrentUser && stats && (
            <Card className="p-6 rounded-3xl border-border bg-primary/5 shadow-sm border-primary/10">
              <h2 className="text-lg font-bold mb-4 text-primary">Your Activity</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-card p-3 rounded-2xl border border-border/50 flex flex-col items-center justify-center text-center">
                  <Heart size={20} className="text-primary mb-1" />
                  <div className="font-display font-bold text-xl">{stats.totalLikes}</div>
                  <div className="text-xs text-muted-foreground">Likes</div>
                </div>
                <div className="bg-card p-3 rounded-2xl border border-border/50 flex flex-col items-center justify-center text-center">
                  <MessageSquare size={20} className="text-secondary mb-1" />
                  <div className="font-display font-bold text-xl">{stats.totalMatches}</div>
                  <div className="text-xs text-muted-foreground">Matches</div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
