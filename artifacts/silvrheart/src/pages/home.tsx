import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetProfileStats, useListRooms } from "@workspace/api-client-react";
import { ArrowRight, ShoppingBag, Utensils, Shirt, Radio, LogIn, UserPlus, MapPin, Wifi } from "lucide-react";
import { Show } from "@clerk/react";

const CITY_IMAGES = [
  { city: "Nairobi", url: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=600&h=400&fit=crop", desc: "Heart of East Africa" },
  { city: "Lagos", url: "https://images.unsplash.com/photo-1618768768003-0f97e4a6b6db?w=600&h=400&fit=crop", desc: "Africa's busiest city" },
  { city: "Mombasa", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&h=400&fit=crop", desc: "Coastal paradise" },
  { city: "Accra", url: "https://images.unsplash.com/photo-1583425423757-09b84d71e1b8?w=600&h=400&fit=crop", desc: "The Gold Coast vibe" },
  { city: "Kigali", url: "https://images.unsplash.com/photo-1593113630400-ea4288922559?w=600&h=400&fit=crop", desc: "City of a thousand hills" },
  { city: "Kisumu", url: "https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=600&h=400&fit=crop", desc: "Lake Victoria gateway" },
];

function Bird({ delay, top, size = 1 }: { delay: number; top: string; size?: number }) {
  return (
    <div style={{ position: "absolute", top, left: "-60px", animation: `flyBird ${14 + delay * 3}s linear ${delay}s infinite`, opacity: 0.7, transform: `scale(${size})` }}>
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
      <rect x={-baseW / 2} y={100 - h} width={baseW} height={h} rx="4" fill="#4a3520" />
      <ellipse cx={0} cy={100 - h - 30} rx={70} ry={20} fill="#1a4a1a" />
      <ellipse cx={-30} cy={100 - h - 20} rx={40} ry={14} fill="#1d5a1d" />
      <ellipse cx={30} cy={100 - h - 22} rx={45} ry={15} fill="#1a4a1a" />
      <ellipse cx={0} cy={100 - h - 38} rx={50} ry={16} fill="#226622" />
    </g>
  );
}

function RiverWave({ offset }: { offset: number }) {
  return (
    <div style={{ position: "absolute", bottom: 0, left: `${offset * 100}%`, width: "200%", height: "100%", background: "linear-gradient(90deg, transparent 0%, rgba(100,180,230,0.35) 30%, rgba(70,150,210,0.5) 50%, rgba(100,180,230,0.35) 70%, transparent 100%)", animation: `river ${8 + offset * 2}s linear infinite`, animationDelay: `${-offset * 4}s` }} />
  );
}

function useLiveCounter(base: number) {
  const [count, setCount] = useState(base);
  useEffect(() => {
    const t = setInterval(() => {
      setCount(c => c + Math.floor(Math.random() * 5) - 2);
    }, 3000);
    return () => clearInterval(t);
  }, []);
  return count;
}

function useCityDetection() {
  const [city, setCity] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) { setLoading(false); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&localityLanguage=en`);
          const data = await res.json();
          setCity(data.city || data.locality || data.countryName || null);
        } catch {
          setCity(null);
        }
        setLoading(false);
      },
      () => { setLoading(false); }
    );
  }, []);

  return { city, loading };
}

export default function Home() {
  const { data: stats } = useGetProfileStats({ query: { enabled: true } });
  const { data: rooms } = useListRooms({ query: { enabled: true } });
  const liveRooms = rooms?.slice(0, 3) ?? [];
  const onlineUsers = useLiveCounter(1248);
  const { city: detectedCity, loading: cityLoading } = useCityDetection();
  const [aiCardVisible, setAiCardVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAiCardVisible(true), 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <style>{`
        @keyframes flyBird {
          0% { transform: translateX(0px) scaleX(1); }
          48% { transform: translateX(calc(100vw + 120px)) scaleX(1); }
          49% { opacity: 0; }
          51% { transform: translateX(calc(100vw + 120px)) scaleX(-1); opacity: 0.7; }
          100% { transform: translateX(0px) scaleX(-1); }
        }
        @keyframes sway1 { 0%,100%{ transform: rotate(-2deg); } 50%{ transform: rotate(2deg); } }
        @keyframes sway2 { 0%,100%{ transform: rotate(-3deg); } 50%{ transform: rotate(2.5deg); } }
        @keyframes sway3 { 0%,100%{ transform: rotate(-1.5deg); } 50%{ transform: rotate(3deg); } }
        @keyframes river { 0%{ transform: translateX(0); } 100%{ transform: translateX(-50%); } }
        @keyframes ripple { 0%,100%{ transform: scaleY(1); } 50%{ transform: scaleY(1.15); } }
        @keyframes animalWalk { 0%{ transform: translateX(0); } 100%{ transform: translateX(180px); } }
        @keyframes floatIn { 0%{ opacity:0; transform:translateY(20px); } 100%{ opacity:1; transform:translateY(0); } }
        @keyframes pulse-glow { 0%,100%{ box-shadow: 0 0 0 0 rgba(234,88,12,0.4); } 50%{ box-shadow: 0 0 0 10px rgba(234,88,12,0); } }
        .ai-float { animation: floatIn 0.6s ease both; }
        .live-pulse { animation: pulse-glow 2s ease-in-out infinite; }
      `}</style>

      {/* ===== NATURE HERO ===== */}
      <div className="relative w-full overflow-hidden" style={{ height: "100vh", minHeight: 580, maxHeight: 900 }}>
        {/* Sky gradient */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #ff6b1a 0%, #ffa040 25%, #ffcc70 55%, #87ceeb 80%, #5ab4d4 100%)" }} />
        {/* Sun */}
        <div className="absolute" style={{ top: "8%", left: "50%", transform: "translateX(-50%)", width: 80, height: 80, borderRadius: "50%", background: "radial-gradient(circle, #fff7c0 0%, #ffd040 60%, #ff8800 100%)", boxShadow: "0 0 60px 30px rgba(255,180,0,0.35)" }} />

        {/* Birds */}
        <Bird delay={0} top="12%" size={0.9} />
        <Bird delay={3} top="18%" size={0.7} />
        <Bird delay={7} top="9%" size={1.1} />
        <Bird delay={11} top="22%" size={0.8} />
        <Bird delay={5} top="15%" size={0.6} />
        <Bird delay={14} top="8%" size={1} />
        <Bird delay={2} top="25%" size={0.75} />

        {/* Hills */}
        <div className="absolute" style={{ bottom: "22%", left: 0, right: 0 }}>
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="w-full" style={{ height: 160 }}>
            <path d="M0,80 Q200,20 400,60 Q600,100 800,40 Q1000,0 1200,50 Q1350,80 1440,60 L1440,160 L0,160Z" fill="rgba(80,120,40,0.55)" />
            <path d="M0,100 Q180,60 360,90 Q540,120 720,70 Q900,30 1080,80 Q1260,110 1440,85 L1440,160 L0,160Z" fill="rgba(60,100,30,0.65)" />
          </svg>
        </div>

        {/* Acacia trees */}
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

        {/* Animals */}
        <div className="absolute" style={{ bottom: "20%", left: "8%", animation: "animalWalk 18s linear 2s infinite" }}>
          <svg width="48" height="28" viewBox="0 0 48 28" fill="none">
            <ellipse cx="24" cy="16" rx="18" ry="9" fill="#2d1a08" /><ellipse cx="36" cy="10" rx="9" ry="7" fill="#2d1a08" />
            <rect x="10" y="22" width="4" height="8" rx="2" fill="#2d1a08" /><rect x="18" y="23" width="4" height="7" rx="2" fill="#2d1a08" />
            <rect x="30" y="22" width="4" height="8" rx="2" fill="#2d1a08" /><rect x="38" y="23" width="4" height="7" rx="2" fill="#2d1a08" />
            <line x1="45" y1="10" x2="48" y2="5" stroke="#2d1a08" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="absolute" style={{ bottom: "20%", right: "12%", animation: "animalWalk 22s linear 5s infinite alternate" }}>
          <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
            <ellipse cx="18" cy="14" rx="13" ry="7" fill="#1a1a10" /><ellipse cx="27" cy="8" rx="7" ry="6" fill="#1a1a10" />
            <rect x="8" y="18" width="3" height="7" rx="1.5" fill="#1a1a10" /><rect x="14" y="19" width="3" height="6" rx="1.5" fill="#1a1a10" />
            <rect x="22" y="18" width="3" height="7" rx="1.5" fill="#1a1a10" /><rect x="28" y="19" width="3" height="6" rx="1.5" fill="#1a1a10" />
          </svg>
        </div>

        {/* River */}
        <div className="absolute" style={{ bottom: "9%", left: 0, right: 0, height: 70, overflow: "hidden" }}>
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(100,185,235,0.6) 0%, rgba(60,140,200,0.9) 100%)" }} />
          <RiverWave offset={0} /><RiverWave offset={0.4} />
          <div className="absolute" style={{ bottom: 12, left: "22%", width: 28, height: 16, borderRadius: "50%", background: "rgba(30,100,30,0.7)", animation: "ripple 3s ease-in-out infinite" }} />
          <div className="absolute" style={{ bottom: 8, left: "55%", width: 22, height: 12, borderRadius: "50%", background: "rgba(30,100,30,0.65)", animation: "ripple 4s ease-in-out 1s infinite" }} />
          <div className="absolute" style={{ bottom: 16, right: "25%", width: 18, height: 10, borderRadius: "50%", background: "rgba(30,100,30,0.6)", animation: "ripple 3.5s ease-in-out 0.5s infinite" }} />
        </div>
        <div className="absolute" style={{ bottom: 0, left: 0, right: 0, height: "10%", background: "linear-gradient(180deg, #4a6b28 0%, #3a5520 100%)" }} />

        {/* ── AI Chat floating card ── */}
        {aiCardVisible && (
          <div className="ai-float absolute top-6 left-6 z-20 max-w-[200px] rounded-2xl p-4 hidden sm:block" style={{ background: "rgba(0,0,0,0.45)", border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(12px)" }}>
            <p className="text-white/70 text-[10px] font-semibold mb-1">💬 AI Insight</p>
            <p className="text-white text-xs font-medium leading-snug">
              {onlineUsers.toLocaleString()} people online · {liveRooms.length} rooms live
            </p>
          </div>
        )}

        {/* ── City detection pill ── */}
        {aiCardVisible && (
          <div className="ai-float absolute top-6 right-6 z-20 rounded-2xl px-4 py-2.5 hidden sm:flex items-center gap-2" style={{ background: "rgba(0,0,0,0.45)", border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(12px)", animationDelay: "0.3s" }}>
            <Wifi size={13} className="text-green-400" />
            <div>
              <p className="text-white/60 text-[9px] font-semibold uppercase tracking-widest">Detected Area</p>
              <p className="text-white text-xs font-bold leading-none mt-0.5">
                {cityLoading ? "Detecting…" : (detectedCity ?? "Africa 🌍")}
              </p>
            </div>
          </div>
        )}

        {/* Hero text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4" style={{ paddingTop: "6%" }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 text-sm font-semibold" style={{ background: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.35)", backdropFilter: "blur(6px)" }}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            <span className="tabular-nums">{onlineUsers.toLocaleString()}</span> Online Now · {liveRooms.length} Live Rooms
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-4 leading-tight" style={{ color: "#fff", textShadow: "0 2px 24px rgba(0,0,0,0.35)" }}>
            Beyond<br />
            <span style={{ color: "#ffd040", textShadow: "0 2px 32px rgba(255,180,0,0.6)" }}>Instagram.</span>
          </h1>
          <p className="text-lg md:text-xl mb-8 max-w-lg font-medium" style={{ color: "rgba(255,255,255,0.9)", textShadow: "0 1px 8px rgba(0,0,0,0.3)" }}>
            AI · Matching · Live Rooms · Events · Squads · Marketplace — one app.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Show when="signed-out">
              <Link href="/sign-up">
                <Button size="lg" className="h-12 px-8 text-base rounded-full font-semibold shadow-xl live-pulse" style={{ background: "#EA580C", color: "#fff", border: "none" }}>
                  <UserPlus size={18} className="mr-2" /> Enter Future Mode ✨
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
                <Button size="lg" className="h-12 px-8 text-base rounded-full font-semibold shadow-xl live-pulse" style={{ background: "#EA580C", color: "#fff", border: "none" }}>
                  Explore Nearby 🌍 <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
            </Show>
          </div>
        </div>
      </div>

      {/* ===== LIVE STATS ===== */}
      <div className="bg-card border-y border-border py-10">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { val: `${onlineUsers.toLocaleString()}`, label: "Online Now", live: true },
            { val: `${stats?.totalMatches ?? "5k"}+`, label: "Matches Made", accent: true },
            { val: `${stats?.totalMessages ?? "50k"}+`, label: "Messages Sent", accent2: true },
            { val: "99%", label: "AI Match Rate" },
          ].map(({ val, label, accent, accent2, live }) => (
            <div key={label}>
              <div className={`text-4xl font-display font-bold mb-1 ${accent ? "text-primary" : accent2 ? "text-secondary" : "text-foreground"} flex items-center justify-center gap-2`}>
                {live && <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />}
                {val}
              </div>
              <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== SMART CITY DETECTOR ===== */}
      <div className="py-16 px-6 max-w-5xl mx-auto">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-foreground mb-1">🌍 Smart City Detector</h2>
            <p className="text-muted-foreground">AI connects you with people, events, and vibes in your area.</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold" style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.3)", color: "#60a5fa" }}>
            <Wifi size={12} /> Live Area Detection
          </div>
        </div>

        {/* Detected city card */}
        <div className="rounded-3xl overflow-hidden mb-8 relative" style={{ height: 220 }}>
          <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200&h=400&fit=crop" alt="map" className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 60%)" }} />
          <div className="absolute bottom-0 left-0 p-6 flex items-end justify-between w-full">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-xs font-bold uppercase tracking-widest">Live Detection</span>
              </div>
              <h3 className="text-white text-2xl font-display font-bold">
                {cityLoading ? "Detecting your area…" : (detectedCity ? `${detectedCity} 🌍` : "Africa 🌍")}
              </h3>
              <p className="text-white/60 text-sm mt-1">Nearby events · beaches · cafés · squads · creators</p>
            </div>
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl flex-shrink-0" style={{ background: "linear-gradient(135deg, #EA580C, #F59E0B)", boxShadow: "0 0 24px rgba(234,88,12,0.5)" }}>
              🌌
            </div>
          </div>
        </div>

        {/* City cards grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {CITY_IMAGES.map((city, i) => (
            <Link key={city.city} href={`/discover?city=${city.city}`}>
              <div className={`relative overflow-hidden rounded-2xl cursor-pointer group ${i === 0 ? "col-span-2 md:col-span-1 md:row-span-2" : ""}`} style={{ height: i === 0 ? 280 : 130 }}>
                <img src={city.url} alt={city.city} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 60%)" }} />
                <div className="absolute bottom-0 left-0 p-3">
                  <div className="text-white font-display font-bold text-lg leading-none">{city.city}</div>
                  <div className="text-white/65 text-xs mt-0.5">{city.desc}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ===== DISCOVER SECTIONS ===== */}
      <div className="py-10 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-display font-bold text-foreground mb-6">Explore SILVRheart</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { href: "/feed?tab=fashion", img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop", label: "Fashion", icon: <Shirt size={16} className="text-white" /> },
            { href: "/feed?tab=cooks", img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop", label: "Cooks", icon: <Utensils size={16} className="text-white" /> },
            { href: "/rooms", img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop", label: "Live", icon: <><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /><Radio size={16} className="text-white" /></> },
            { href: "/marketplace", img: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400&h=300&fit=crop", label: "Shop", icon: <ShoppingBag size={16} className="text-white" /> },
          ].map(({ href, img, label, icon }) => (
            <Link key={label} href={href}>
              <div className="group cursor-pointer rounded-2xl overflow-hidden relative" style={{ height: 200 }}>
                <img src={img} alt={label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 55%)" }} />
                <div className="absolute bottom-0 left-0 p-4 flex items-center gap-2">
                  {icon}
                  <span className="font-display font-bold text-white text-base">{label}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ===== LIVE ROOMS ===== */}
      {liveRooms.length > 0 && (
        <div className="py-10 px-6 max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-5">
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
