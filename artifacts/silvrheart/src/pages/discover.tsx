import { useState } from "react";
import { useListProfiles, useLikeProfile } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Heart, MapPin, Sparkles, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function Discover() {
  const [moodFilter, setMoodFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const { toast } = useToast();

  const { data: profiles, isLoading, refetch } = useListProfiles({
    mood: moodFilter || undefined,
    city: cityFilter || undefined,
  });

  const likeMutation = useLikeProfile();

  const [currentIndex, setCurrentIndex] = useState(0);

  const currentProfile = profiles?.[currentIndex];

  const handleAction = (action: "like" | "pass") => {
    if (!currentProfile) return;

    likeMutation.mutate(
      { data: { fromProfileId: 1, toProfileId: currentProfile.id, action } },
      {
        onSuccess: (result) => {
          if (result.isMatch) {
            toast({
              title: "It's a Match!",
              description: `You and ${currentProfile.name} liked each other.`,
            });
          }
          setCurrentIndex((prev) => prev + 1);
        },
      }
    );
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-6 max-w-xl mx-auto w-full h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-bold text-foreground">Discover</h1>
        <div className="flex gap-2">
          <Input
            placeholder="City"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-24 md:w-32"
          />
          <Input
            placeholder="Mood"
            value={moodFilter}
            onChange={(e) => setMoodFilter(e.target.value)}
            className="w-24 md:w-32"
          />
        </div>
      </div>

      <div className="flex-1 relative flex flex-col items-center justify-center min-h-[400px]">
        {isLoading ? (
          <Card className="w-full h-[500px] overflow-hidden rounded-3xl border-0 shadow-2xl relative">
            <Skeleton className="w-full h-full" />
          </Card>
        ) : !currentProfile ? (
          <div className="text-center p-8">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="text-muted-foreground w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold mb-2">No more profiles</h3>
            <p className="text-muted-foreground">Try adjusting your filters or check back later.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setCityFilter("");
                setMoodFilter("");
                setCurrentIndex(0);
                refetch();
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <Card className="w-full h-full max-h-[600px] overflow-hidden rounded-[2rem] border-0 shadow-2xl relative group bg-card">
            <img
              src={currentProfile.photoUrl || "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=800&q=80"}
              alt={currentProfile.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <h2 className="text-4xl font-display font-bold flex items-center gap-3">
                    {currentProfile.name}, {currentProfile.age}
                  </h2>
                  <div className="flex items-center gap-2 mt-2 text-white/80">
                    <MapPin size={16} />
                    <span>{currentProfile.city}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="secondary" className="bg-primary/20 text-primary border-0 backdrop-blur-md">
                  {currentProfile.mood}
                </Badge>
                {currentProfile.hobbies.slice(0, 3).map((hobby) => (
                  <Badge key={hobby} variant="outline" className="text-white border-white/20 backdrop-blur-md">
                    {hobby}
                  </Badge>
                ))}
              </div>

              <p className="text-white/90 line-clamp-2 mb-6">
                {currentProfile.bio}
              </p>
            </div>
          </Card>
        )}
      </div>

      {currentProfile && (
        <div className="flex justify-center items-center gap-6 mt-6 pb-6">
          <Button
            size="icon"
            variant="outline"
            className="w-16 h-16 rounded-full border-2 border-muted hover:border-destructive hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-all duration-300 shadow-lg"
            onClick={() => handleAction("pass")}
            disabled={likeMutation.isPending}
          >
            <X size={32} />
          </Button>
          <Button
            size="icon"
            className="w-20 h-20 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 shadow-xl shadow-primary/30"
            onClick={() => handleAction("like")}
            disabled={likeMutation.isPending}
          >
            <Heart size={36} fill="currentColor" />
          </Button>
        </div>
      )}
    </div>
  );
}
