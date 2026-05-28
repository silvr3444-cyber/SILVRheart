import { useState } from "react";
import { useListProfiles, useLikeProfile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { X, Heart, MapPin, Sparkles, ChevronLeft, ChevronRight, Info } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const CITY_SCENES: Record<string, { url: string; label: string }> = {
  Nairobi: { url: "https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=800&h=200&fit=crop", label: "Nairobi, Kenya" },
  Lagos: { url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=800&h=200&fit=crop", label: "Lagos, Nigeria" },
  Accra: { url: "https://images.unsplash.com/photo-1583425423757-09b84d71e1b8?w=800&h=200&fit=crop", label: "Accra, Ghana" },
  Kampala: { url: "https://images.unsplash.com/photo-1627308595216-0152db2139b9?w=800&h=200&fit=crop", label: "Kampala, Uganda" },
  Mombasa: { url: "https://images.unsplash.com/photo-1580746738099-0618ec40e1e2?w=800&h=200&fit=crop", label: "Mombasa, Kenya" },
  "Dar es Salaam": { url: "https://images.unsplash.com/photo-1580746738099-0618ec40e1e2?w=800&h=200&fit=crop", label: "Dar es Salaam, Tanzania" },
  Kigali: { url: "https://images.unsplash.com/photo-1593113630400-ea4288922559?w=800&h=200&fit=crop", label: "Kigali, Rwanda" },
  "Addis Ababa": { url: "https://images.unsplash.com/photo-1565967511849-76a60a516170?w=800&h=200&fit=crop", label: "Addis Ababa, Ethiopia" },
  Abidjan: { url: "https://images.unsplash.com/photo-1601581875039-e899893d520c?w=800&h=200&fit=crop", label: "Abidjan, Côte d'Ivoire" },
  Kumasi: { url: "https://images.unsplash.com/photo-1583425423757-09b84d71e1b8?w=800&h=200&fit=crop", label: "Kumasi, Ghana" },
  Ibadan: { url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=800&h=200&fit=crop", label: "Ibadan, Nigeria" },
  Abuja: { url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=800&h=200&fit=crop", label: "Abuja, Nigeria" },
  Enugu: { url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=800&h=200&fit=crop", label: "Enugu, Nigeria" },
  Kano: { url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=800&h=200&fit=crop", label: "Kano, Nigeria" },
  "Port Harcourt": { url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=800&h=200&fit=crop", label: "Port Harcourt, Nigeria" },
};

const MOOD_COLORS: Record<string, string> = {
  Creative: "bg-purple-500/30 text-purple-200",
  Ambitious: "bg-orange-500/30 text-orange-200",
  Chill: "bg-blue-500/30 text-blue-200",
  Adventurous: "bg-green-500/30 text-green-200",
  Vibrant: "bg-pink-500/30 text-pink-200",
  Focused: "bg-yellow-500/30 text-yellow-200",
  Joyful: "bg-rose-500/30 text-rose-200",
  Energetic: "bg-red-500/30 text-red-200",
  Cultural: "bg-amber-500/30 text-amber-200",
  Driven: "bg-indigo-500/30 text-indigo-200",
  Soulful: "bg-violet-500/30 text-violet-200",
  Musical: "bg-teal-500/30 text-teal-200",
  Warm: "bg-orange-400/30 text-orange-100",
  Intellectual: "bg-cyan-500/30 text-cyan-200",
  Dramatic: "bg-fuchsia-500/30 text-fuchsia-200",
};

const CITIES = ["All Cities", "Nairobi", "Lagos", "Accra", "Kampala", "Kigali", "Addis Ababa", "Dar es Salaam", "Mombasa", "Abidjan", "Abuja"];

export default function Discover() {
  const [cityFilter, setCityFilter] = useState("");
  const [moodFilter, setMoodFilter] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showBio, setShowBio] = useState(false);
  const { toast } = useToast();

  const { data: profiles, isLoading, refetch } = useListProfiles({
    mood: moodFilter || undefined,
    city: cityFilter || undefined,
  });

  const likeMutation = useLikeProfile();
  const currentProfile = profiles?.[currentIndex];
  const cityScene = currentProfile ? (CITY_SCENES[currentProfile.city] ?? null) : null;
  const moodColor = currentProfile ? (MOOD_COLORS[currentProfile.mood] ?? "bg-white/20 text-white") : "";

  const handleAction = (action: "like" | "pass") => {
    if (!currentProfile) return;
    likeMutation.mutate(
      { data: { fromProfileId: 1, toProfileId: currentProfile.id, action } },
      {
        onSuccess: (result) => {
          if (result.isMatch) {
            toast({ title: "It's a Match!", description: `You and ${currentProfile.name} liked each other.` });
          }
          setCurrentIndex(prev => prev + 1);
          setShowBio(false);
        },
      }
    );
  };

  const prev = () => { if (currentIndex > 0) { setCurrentIndex(i => i - 1); setShowBio(false); } };
  const next = () => { if (profiles && currentIndex < profiles.length - 1) { setCurrentIndex(i => i + 1); setShowBio(false); } };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-6 max-w-xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl font-display font-bold text-foreground">Discover</h1>
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
          {profiles && currentIndex < profiles.length && (
            <span>{currentIndex + 1} / {profiles.length}</span>
          )}
        </div>
      </div>

      {/* City filter chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-2">
        {CITIES.map(city => (
          <button
            key={city}
            onClick={() => { setCityFilter(city === "All Cities" ? "" : city); setCurrentIndex(0); }}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              (city === "All Cities" && !cityFilter) || cityFilter === city
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {city}
          </button>
        ))}
      </div>

      {/* Card area */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-[480px]">
        {isLoading ? (
          <div className="w-full h-[540px] rounded-[2rem] overflow-hidden bg-muted animate-pulse" />
        ) : !currentProfile ? (
          <div className="text-center p-10">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="text-muted-foreground w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold mb-2">You've seen everyone!</h3>
            <p className="text-muted-foreground mb-4">New profiles coming soon. Try a different city.</p>
            <Button variant="outline" onClick={() => { setCityFilter(""); setMoodFilter(""); setCurrentIndex(0); refetch(); }}>
              Start Over
            </Button>
          </div>
        ) : (
          <div className="w-full relative rounded-[2rem] overflow-hidden shadow-2xl bg-black" style={{ height: 540 }}>
            {/* Profile photo */}
            <img
              src={currentProfile.photoUrl || "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=600&h=800&fit=crop"}
              alt={currentProfile.name}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />

            {/* City scene strip at top */}
            {cityScene && (
              <div className="absolute top-0 left-0 right-0 h-24 overflow-hidden">
                <img src={cityScene.url} alt={cityScene.label} className="w-full h-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60" />
                <div className="absolute bottom-2 left-4 flex items-center gap-1.5">
                  <MapPin size={11} className="text-white/80" />
                  <span className="text-white/80 text-xs font-medium">{cityScene.label}</span>
                </div>
              </div>
            )}

            {/* Info toggle */}
            <button
              onClick={() => setShowBio(v => !v)}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors"
            >
              <Info size={16} />
            </button>

            {/* Bottom info */}
            <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
              {/* Name + age */}
              <div className="mb-2">
                <h2 className="text-4xl font-display font-bold text-white leading-none">
                  {currentProfile.name.split(" ")[0]}, <span className="font-normal">{currentProfile.age}</span>
                </h2>
                <p className="text-white/60 text-sm mt-1">{currentProfile.city}</p>
              </div>

              {/* Mood + hobbies */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${moodColor}`}>
                  {currentProfile.mood}
                </span>
                {currentProfile.hobbies.slice(0, 3).map(h => (
                  <span key={h} className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-white/90 backdrop-blur-sm">
                    {h}
                  </span>
                ))}
              </div>

              {/* Bio expand */}
              {showBio && (
                <p className="text-white/85 text-sm leading-relaxed mb-3 bg-black/30 backdrop-blur-sm rounded-xl p-3">
                  {currentProfile.bio}
                </p>
              )}
            </div>

            {/* Nav arrows */}
            <button
              onClick={prev}
              disabled={currentIndex === 0}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-all disabled:opacity-30 z-20"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={next}
              disabled={!profiles || currentIndex >= profiles.length - 1}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-all disabled:opacity-30 z-20"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Action buttons */}
      {currentProfile && (
        <div className="flex justify-center items-center gap-6 mt-5 pb-4">
          <Button
            size="icon"
            variant="outline"
            className="w-16 h-16 rounded-full border-2 border-muted hover:border-destructive hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-all duration-300 shadow-lg"
            onClick={() => handleAction("pass")}
            disabled={likeMutation.isPending}
          >
            <X size={28} />
          </Button>

          {/* Profile counter dots */}
          {profiles && profiles.length > 0 && (
            <div className="flex gap-1.5">
              {profiles.slice(Math.max(0, currentIndex - 2), Math.min(profiles.length, currentIndex + 3)).map((_, i) => {
                const idx = Math.max(0, currentIndex - 2) + i;
                return (
                  <div
                    key={idx}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: idx === currentIndex ? 20 : 6,
                      height: 6,
                      background: idx === currentIndex ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                      opacity: idx === currentIndex ? 1 : 0.4,
                    }}
                  />
                );
              })}
            </div>
          )}

          <Button
            size="icon"
            className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 shadow-xl shadow-primary/30"
            onClick={() => handleAction("like")}
            disabled={likeMutation.isPending}
          >
            <Heart size={32} fill="currentColor" />
          </Button>
        </div>
      )}
    </div>
  );
}
