import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetProfileStats, useListRooms } from "@workspace/api-client-react";
import { ArrowRight, ShoppingBag, Utensils, Shirt, Radio, LogIn, UserPlus } from "lucide-react";
import { Show } from "@clerk/react";

const CITY_IMAGES = [
  { city: "Nairobi", url: "https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=600&h=400&fit=crop", desc: "Heart of East Africa" },
  { city: "Lagos", url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=600&h=400&fit=crop", desc: "Africa's busiest city" },
  { city: "Accra", url: "https://images.unsplash.com/photo-1583425423757-09b84d71e1b8?w=600&h=400&fit=crop", desc: "The Gold Coast vibe" },
  { city: "Kampala", url: "https://images.unsplash.com/photo-1627308595216-0152db2139b9?w=600&h=400&fit=crop", desc: "The Pearl of Africa" },
  { city: "Dar es Salaam", url: "https://images.unsplash.com/photo-1580746738099-0618ec40e1e2?w=600&h=400&fit=crop", desc: "Indian Ocean breeze" },
];

function Bird({ delay, top, size = 1 }: { delay: number; top: string; size?: number }) {
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "-60px",
        animation: `flyBird ${14 + delay * 3}s linear ${delay}s infinite`,
        opacity: 0.7,
        transform: `scale(${size})`,
      }}
    >
      <svg width="30" height="16" viewBox="0 0 30 16" fill="none">
        <path d="M15 8 C10 4, 2 3, 0 6 C4 5, 8 8, 15 8 C22 8, 26 5, 30 6 C28 3, 20 4, 15 8Z" fill="rgba(30,20,10,0.55)" />
      </svg>
    </div>
  );
}

function AcaciaTree({ x, h, sway }: { x: number; h: number; sway: number }) {
  const baseW = 18;
  return (
    <g transform={`translate(${x}, 0)`} style={{ transformOrigin: `${x}px 100%`, animation: `sway${sway} ${6 + sway}s ease-in-out infinite` }}>
      {/* trunk */}
      <rect x={-baseW / 2} y={100 - h} width={baseW} height={h} rx="4" fill="#4a3520" />
      {/* canopy layers */}
      <ellipse cx={0} cy={100 - h - 30} rx={70} ry={20} fill="#1a4a1a" />
      <ellipse cx={-30} cy={100 - h - 20} rx={40} ry={14} fill="#1d5a1d" />
      <ellipse cx={30} cy={100 - h - 22} rx={45} ry={15} fill="#1a4a1a" />
      <ellipse cx={0} cy={100 - h - 38} rx={50} ry={16} fill="#226622" />
    </g>
  );
}

function RiverWave({ offset }: { offset: number }) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: `${offset * 100}%`,
        width: "200%",
        height: "100%",
        background: "linear-gradient(90deg, transparent 0%, rgba(100,180,230,0.35) 30%, rgba(70,150,210,0.5) 50%, rgba(100,180,230,0.35) 70%, transparent 100%)",
        animation: `river ${8 + offset * 2}s linear infinite`,
        animationDelay: `${-offset * 4}s`,
      }}
    />
  );
}

export default function Home() {
  const { data: stats } = useGetProfileStats({ query: { enabled: true } });
  const { data: rooms } = useListRooms({ query: { enabled: true } });
  const liveRooms = rooms?.slice(0, 3) ?? [];
  const [cityIdx, setCityIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCityIdx(i => (i + 1) % CITY_IMAGES.length), 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <style>{`
        @keyframes flyBird {
          0% { transform: translateX(0px) scaleX(1); }
          48% { transform: translateX(calc(100vw + 120px)) scaleX(1); }
          49% { transform: translateX(calc(100vw + 120px)) scaleX(-1); opacity: 0; }
          50% { transform: translateX(calc(100vw + 120px)) scaleX(-1); opacity: 0; }
          51% { transform: translateX(calc(100vw + 120px)) scaleX(-1); opacity: 0.7; }
          100% { transform: translateX(0px) scaleX(-1); }
        }
        @keyframes sway1 { 0%,100%{ transform: rotate(-2deg); } 50%{ transform: rotate(2deg); } }
        @keyframes sway2 { 0%,100%{ transform: rotate(-3deg); } 50%{ transform: rotate(2.5deg); } }
        @keyframes sway3 { 0%,100%{ transform: rotate(-1.5deg); } 50%{ transform: rotate(3deg); } }
        @keyframes river { 0%{ transform: translateX(0); } 100%{ transform: translateX(-50%); } }
        @keyframes ripple { 0%,100%{ transform: scaleY(1); } 50%{ transform: scaleY(1.15); } }
        @keyframes animalWalk {
          0%{ transform: translateX(0); }
          100%{ transform: translateX(180px); }
        }
        @keyframes fadeSlide {
          0%{ opacity:0; transform:translateY(10px); }
          100%{ opacity:1; transform:translateY(0); }
        }
        .city-card { animation: fadeSlide 0.5s ease both; }
      `}</style>

      {/* ===== NATURE HERO ===== */}
      <div className="relative w-full overflow-hidden" style={{ height: "100vh", minHeight: "580px", maxHeight: "900px" }}>
        {/* Sky gradient */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #ff6b1a 0%, #ffa040 25%, #ffcc70 55%, #87ceeb 80%, #5ab4d4 100%)" }} />

        {/* Sun */}
        <div className="absolute" style={{ top: "8%", left: "50%", transform: "translateX(-50%)", width: 80, height: 80, borderRadius: "50%", background: "radial-gradient(circle, #fff7c0 0%, #ffd040 60%, #ff8800 100%)", boxShadow: "0 0 60px 30px rgba(255,180,0,0.35)" }} />

        {/* Flying birds */}
        <Bird delay={0} top="12%" size={0.9} />
        <Bird delay={3} top="18%" size={0.7} />
        <Bird delay={7} top="9%" size={1.1} />
        <Bird delay={11} top="22%" size={0.8} />
        <Bird delay={5} top="15%" size={0.6} />
        <Bird delay={14} top="8%" size={1} />
        <Bird delay={2} top="25%" size={0.75} />

        {/* Distant hills / savanna */}
        <div className="absolute" style={{ bottom: "22%", left: 0, right: 0 }}>
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="w-full h-full" style={{ height: 160 }}>
            <path d="M0,80 Q200,20 400,60 Q600,100 800,40 Q1000,0 1200,50 Q1350,80 1440,60 L1440,160 L0,160Z" fill="rgba(80,120,40,0.55)" />
            <path d="M0,100 Q180,60 360,90 Q540,120 720,70 Q900,30 1080,80 Q1260,110 1440,85 L1440,160 L0,160Z" fill="rgba(60,100,30,0.65)" />
          </svg>
        </div>

        {/* Acacia tree silhouettes */}
        <div className="absolute" style={{ bottom: "19%", left: 0, right: 0 }}>
          <svg viewBox="0 0 1440 130" preserveAspectRatio="none" className="w-full" style={{ height: 130 }}>
            <AcaciaTree x={80} h={70} sway={1} />
            <AcaciaTree x={220} h={55} sway={2} />
            <AcaciaTree x={400} h={80} sway={3} />
            <AcaciaTree x={700} h={60} sway={1} />
            <AcaciaTree x={950} h={90} sway={2} />
            <AcaciaTree x={1150} h={65} sway={3} />
            <AcaciaTree x={1320} h={75} sway={1} />
          </svg>
        </div>

        {/* Grazing animals (simple silhouettes) */}
        <div className="absolute" style={{ bottom: "20%", left: "8%", animation: "animalWalk 18s linear 2s infinite" }}>
          <svg width="48" height="28" viewBox="0 0 48 28" fill="none">
            <ellipse cx="24" cy="16" rx="18" ry="9" fill="#2d1a08" />
            <ellipse cx="36" cy="10" rx="9" ry="7" fill="#2d1a08" />
            <rect x="10" y="22" width="4" height="8" rx="2" fill="#2d1a08" />
            <rect x="18" y="23" width="4" height="7" rx="2" fill="#2d1a08" />
            <rect x="30" y="22" width="4" height="8" rx="2" fill="#2d1a08" />
            <rect x="38" y="23" width="4" height="7" rx="2" fill="#2d1a08" />
            <line x1="45" y1="10" x2="48" y2="5" stroke="#2d1a08" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="absolute" style={{ bottom: "20%", right: "12%", animation: "animalWalk 22s linear 5s infinite alternate" }}>
          <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
            <ellipse cx="18" cy="14" rx="13" ry="7" fill="#1a1a10" />
            <ellipse cx="27" cy="8" rx="7" ry="6" fill="#1a1a10" />
            <rect x="8" y="18" width="3" height="7" rx="1.5" fill="#1a1a10" />
            <rect x="14" y="19" width="3" height="6" rx="1.5" fill="#1a1a10" />
            <rect x="22" y="18" width="3" height="7" rx="1.5" fill="#1a1a10" />
            <rect x="28" y="19" width="3" height="6" rx="1.5" fill="#1a1a10" />
          </svg>
        </div>

        {/* River section */}
        <div className="absolute" style={{ bottom: "9%", left: 0, right: 0, height: 70, overflow: "hidden" }}>
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(100,185,235,0.6) 0%, rgba(60,140,200,0.9) 100%)", borderRadius: "0 0 0 0" }} />
          <RiverWave offset={0} />
          <RiverWave offset={0.4} />
          {/* Lily pads */}
          <div className="absolute" style={{ bottom: 12, left: "22%", width: 28, height: 16, borderRadius: "50%", background: "rgba(30,100,30,0.7)", animation: "ripple 3s ease-in-out infinite" }} />
          <div className="absolute" style={{ bottom: 8, left: "55%", width: 22, height: 12, borderRadius: "50%", background: "rgba(30,100,30,0.65)", animation: "ripple 4s ease-in-out 1s infinite" }} />
          <div className="absolute" style={{ bottom: 16, right: "25%", width: 18, height: 10, borderRadius: "50%", background: "rgba(30,100,30,0.6)", animation: "ripple 3.5s ease-in-out 0.5s infinite" }} />
        </div>

        {/* Ground */}
        <div className="absolute" style={{ bottom: 0, left: 0, right: 0, height: "10%", background: "linear-gradient(180deg, #4a6b28 0%, #3a5520 100%)" }} />

        {/* Centered headline */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pt-0" style={{ paddingTop: "4%" }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 text-sm font-semibold" style={{ background: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.35)", backdropFilter: "blur(6px)" }}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            {liveRooms.length} Live Rooms Active Now
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-4 leading-tight" style={{ color: "#fff", textShadow: "0 2px 24px rgba(0,0,0,0.35)" }}>
            Find Your<br />
            <span style={{ color: "#ffd040", textShadow: "0 2px 32px rgba(255,180,0,0.6)" }}>Vibe</span>
          </h1>
          <p className="text-lg md:text-xl mb-8 max-w-lg font-medium" style={{ color: "rgba(255,255,255,0.9)", textShadow: "0 1px 8px rgba(0,0,0,0.3)" }}>
            The premium space for African youth to connect, match, and share their world.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Show when="signed-out">
              <Link href="/sign-up">
                <Button size="lg" className="h-12 px-8 text-base rounded-full font-semibold shadow-xl" style={{ background: "#EA580C", color: "#fff", border: "none" }}>
                  <UserPlus size={18} className="mr-2" /> Join Free
                </Button>
              </Link>
              <Link href="/sign-in">
                <Button size="lg" variant="outline" className="h-12 px-8 text-base rounded-full font-semibold" style={{ background: "rgba(255,255,255,0.18)", color: "#fff", border: "2px solid rgba(255,255,255,0.5)", backdropFilter: "blur(6px)" }}>
                  <LogIn size={18} className="mr-2" /> Sign In
                </Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/discover">
                <Button size="lg" className="h-12 px-8 text-base rounded-full font-semibold shadow-xl" style={{ background: "#EA580C", color: "#fff", border: "none" }}>
                  Start Discovering <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
            </Show>
          </div>
        </div>
      </div>

      {/* ===== STATS BAR ===== */}
      <div className="bg-card border-y border-border py-10">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { val: "10k+", label: "Active Users" },
            { val: `${stats?.totalMatches ?? "5k"}+`, label: "Matches Made", accent: true },
            { val: `${stats?.totalMessages ?? "50k"}+`, label: "Messages Sent", accent2: true },
            { val: "5", label: "Major Cities" },
          ].map(({ val, label, accent, accent2 }) => (
            <div key={label}>
              <div className={`text-4xl font-display font-bold mb-1 ${accent ? "text-primary" : accent2 ? "text-secondary" : "text-foreground"}`}>{val}</div>
              <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== CITY GALLERY ===== */}
      <div className="py-16 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-display font-bold text-foreground mb-2">Across Africa</h2>
        <p className="text-muted-foreground mb-8">Connect with youth in cities across the continent.</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {CITY_IMAGES.map((city, i) => (
            <div key={city.city} className={`relative overflow-hidden rounded-2xl cursor-pointer group ${i === 0 ? "md:col-span-2 md:row-span-1" : ""}`} style={{ aspectRatio: i === 0 ? "16/7" : "4/3" }}>
              <img src={city.url} alt={city.city} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 60%)" }} />
              <div className="absolute bottom-0 left-0 p-4">
                <div className="text-white font-display font-bold text-xl">{city.city}</div>
                <div className="text-white/75 text-sm">{city.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== DISCOVER SECTIONS ===== */}
      <div className="py-10 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-display font-bold text-foreground mb-8">Explore SILVRheart</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/feed?tab=fashion">
            <div className="group cursor-pointer rounded-2xl overflow-hidden relative" style={{ height: 200 }}>
              <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop" alt="Fashion" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 55%)" }} />
              <div className="absolute bottom-0 left-0 p-4 flex items-center gap-2">
                <Shirt size={18} className="text-white" />
                <span className="font-display font-bold text-white text-base">Fashion</span>
              </div>
            </div>
          </Link>
          <Link href="/feed?tab=cooks">
            <div className="group cursor-pointer rounded-2xl overflow-hidden relative" style={{ height: 200 }}>
              <img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop" alt="Cooks" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 55%)" }} />
              <div className="absolute bottom-0 left-0 p-4 flex items-center gap-2">
                <Utensils size={18} className="text-white" />
                <span className="font-display font-bold text-white text-base">Cooks</span>
              </div>
            </div>
          </Link>
          <Link href="/rooms">
            <div className="group cursor-pointer rounded-2xl overflow-hidden relative" style={{ height: 200 }}>
              <img src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop" alt="Live" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(180,30,30,0.7) 0%, transparent 55%)" }} />
              <div className="absolute bottom-0 left-0 p-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <Radio size={18} className="text-white" />
                <span className="font-display font-bold text-white text-base">Live</span>
              </div>
            </div>
          </Link>
          <Link href="/marketplace">
            <div className="group cursor-pointer rounded-2xl overflow-hidden relative" style={{ height: 200 }}>
              <img src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400&h=300&fit=crop" alt="Marketplace" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 55%)" }} />
              <div className="absolute bottom-0 left-0 p-4 flex items-center gap-2">
                <ShoppingBag size={18} className="text-white" />
                <span className="font-display font-bold text-white text-base">Shop</span>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* ===== LIVE ROOMS ===== */}
      {liveRooms.length > 0 && (
        <div className="py-10 px-6 max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <h2 className="text-2xl font-display font-bold text-foreground">Live Now</h2>
            </div>
            <Link href="/rooms" className="text-primary text-sm font-semibold hover:underline flex items-center gap-1">
              See all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
            {liveRooms.map(room => (
              <Link key={room.id} href="/rooms">
                <div className="flex-shrink-0 w-64 bg-card border border-border rounded-2xl p-4 cursor-pointer hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{room.type}</span>
                    <span className="flex items-center gap-1 text-xs text-red-500 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> LIVE
                    </span>
                  </div>
                  <div className="font-bold text-foreground text-sm mb-1 truncate">{room.name}</div>
                  <div className="text-xs text-muted-foreground">{room.participantsCount} listening</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
