import { useGetTrendingFeed } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";
import { Flame, TrendingUp } from "lucide-react";

export default function Trending() {
  const { data: trending, isLoading } = useGetTrendingFeed();

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading trends...</div>;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto w-full pb-24">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
          <Flame size={28} />
        </div>
        <h1 className="text-3xl font-display font-bold text-foreground">Trending Now</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <TrendingUp size={20} className="text-primary" />
            Top Posts
          </h2>
          
          {trending?.topPosts.map((post) => (
            <Card key={post.id} className="p-4 bg-card border-border shadow-sm rounded-2xl hover:border-primary/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <Link href={`/profile/${post.profile.id}`}>
                  <Avatar className="w-10 h-10 cursor-pointer border border-border">
                    <AvatarImage src={post.profile.photoUrl || undefined} />
                    <AvatarFallback>{post.profile.name[0]}</AvatarFallback>
                  </Avatar>
                </Link>
                <div>
                  <div className="font-bold text-foreground">{post.profile.name}</div>
                  <div className="text-xs text-muted-foreground">{post.likesCount} likes</div>
                </div>
              </div>
              <p className="text-foreground/90 whitespace-pre-wrap">{post.content}</p>
            </Card>
          ))}
        </div>

        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Flame size={20} className="text-secondary" />
            Profiles on Fire
          </h2>
          
          <div className="space-y-4">
            {trending?.topProfiles.map((profile, i) => (
              <Link key={profile.id} href={`/profile/${profile.id}`}>
                <Card className="p-3 bg-card border-border shadow-sm rounded-2xl flex items-center gap-4 hover:bg-muted/50 transition-colors cursor-pointer group">
                  <div className="font-display font-bold text-xl text-muted-foreground group-hover:text-primary transition-colors w-6 text-center">
                    {i + 1}
                  </div>
                  <Avatar className="w-12 h-12 border-2 border-transparent group-hover:border-primary transition-colors">
                    <AvatarImage src={profile.photoUrl || undefined} />
                    <AvatarFallback>{profile.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-bold text-foreground">{profile.name}</div>
                    <div className="text-xs text-muted-foreground">{profile.city}</div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
