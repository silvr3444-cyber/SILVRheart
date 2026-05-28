const TICKERS = [
  "🔥 Nairobi Nightlife Trending",
  "🎵 Afrobeat Events Live Now",
  "🏖 Mombasa Beach Parties This Weekend",
  "💜 AI Matching Active · 24K Chats",
  "📸 Fashion Feed Exploding in Lagos",
  "⚡ 3 New Squads Formed in Accra",
  "🌿 Forest Mode · Most Used Theme Tonight",
  "🎤 Live Room: Afro House Session",
  "🏆 Top Match Score: 97% Chemistry",
  "🌍 Kigali Creators Trending",
];

export function TrendingTicker() {
  const repeated = [...TICKERS, ...TICKERS];

  return (
    <div className="w-full overflow-hidden border-b border-border bg-card/80 backdrop-blur-sm" style={{ height: 36 }}>
      <style>{`
        @keyframes tickerScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
      <div
        className="flex items-center h-full whitespace-nowrap text-xs font-semibold text-muted-foreground gap-8"
        style={{ animation: "tickerScroll 30s linear infinite", width: "max-content", paddingLeft: 24 }}
      >
        {repeated.map((item, i) => (
          <span key={i} className="flex items-center gap-8">
            {item}
            <span className="text-border select-none">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
