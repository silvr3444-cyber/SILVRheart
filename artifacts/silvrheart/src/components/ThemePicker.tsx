import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, Zap } from "lucide-react";
import { useTheme, THEMES, MOODS } from "@/hooks/use-theme";

export function ThemePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme, setTheme, autoTime, setAutoTime, currentMood, setMood, config, nextChange } = useTheme();
  const [previewId, setPreviewId] = useState<string | null>(null);

  const preview = previewId ? THEMES.find(t => t.id === previewId) : null;
  const display = preview ?? config;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Panel */}
          <motion.div
            className="relative w-full sm:max-w-sm bg-card border border-border rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 340 }}
            onClick={e => e.stopPropagation()}
          >
            {/* Gradient header */}
            <div
              className="px-6 pt-6 pb-8 relative overflow-hidden"
              style={{ background: display.gradient }}
            >
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 70% 30%, white 0%, transparent 60%)" }} />
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-white/80 text-xs font-semibold uppercase tracking-widest mb-1">Active Theme</p>
                  <h2 className="text-white text-2xl font-display font-bold">
                    {display.emoji} {display.name}
                  </h2>
                  <p className="text-white/75 text-sm mt-0.5">{display.desc}</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors">
                  <X size={18} />
                </button>
              </div>
              {currentMood && !autoTime && (
                <div className="mt-3 relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-white text-xs font-semibold">
                    <Zap size={12} /> Mood: {currentMood}
                  </span>
                </div>
              )}
              {autoTime && (
                <div className="mt-3 relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-white text-xs font-semibold">
                    <Clock size={12} /> Auto · Next: {nextChange}
                  </span>
                </div>
              )}
            </div>

            <div className="p-5 space-y-5">
              {/* Theme tiles */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Choose Theme</p>
                <div className="grid grid-cols-5 gap-2">
                  {THEMES.map(t => (
                    <button
                      key={t.id}
                      onClick={() => { setTheme(t.id); setPreviewId(null); }}
                      onMouseEnter={() => setPreviewId(t.id)}
                      onMouseLeave={() => setPreviewId(null)}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <div
                        className="w-12 h-12 rounded-2xl transition-all duration-200 group-hover:scale-110"
                        style={{
                          background: t.gradient,
                          boxShadow: theme === t.id
                            ? `0 0 0 3px ${t.primary}, 0 4px 12px ${t.primary}55`
                            : "none",
                        }}
                      >
                        <div className="w-full h-full rounded-2xl flex items-center justify-center text-lg">
                          {t.emoji}
                        </div>
                      </div>
                      <span className={`text-[10px] font-semibold transition-colors ${theme === t.id ? "text-foreground" : "text-muted-foreground"}`}>
                        {t.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood section */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Set Your Mood</p>
                <div className="flex gap-2 flex-wrap">
                  {MOODS.map(m => (
                    <button
                      key={m.mood}
                      onClick={() => setMood(m.mood, m.theme)}
                      className="flex items-center gap-2 px-3 py-2 rounded-2xl border transition-all text-sm font-semibold"
                      style={currentMood === m.mood && !autoTime ? {
                        borderColor: config.primary,
                        background: `${config.primary}22`,
                        color: config.primary,
                      } : {
                        borderColor: "hsl(var(--border))",
                        background: "hsl(var(--muted))",
                        color: "hsl(var(--muted-foreground))",
                      }}
                    >
                      <span className="text-base">{m.emoji}</span> {m.mood}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto time toggle */}
              <div className="flex items-center justify-between bg-muted rounded-2xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${config.primary}22` }}>
                    <Clock size={16} style={{ color: config.primary }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Auto by Time</p>
                    <p className="text-xs text-muted-foreground">Day → Sunset · Dusk → Forest · Night → Midnight</p>
                  </div>
                </div>
                <button
                  onClick={() => setAutoTime(!autoTime)}
                  className="relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0"
                  style={{ background: autoTime ? config.primary : "hsl(var(--border))" }}
                >
                  <span
                    className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300"
                    style={{ transform: autoTime ? "translateX(20px)" : "translateX(0)" }}
                  />
                </button>
              </div>

              {/* Neon glow preview for dark themes */}
              {config.dark && (
                <div
                  className="rounded-2xl p-4 flex items-center gap-3"
                  style={{
                    background: `${config.primary}14`,
                    border: `1px solid ${config.primary}33`,
                    boxShadow: `0 0 20px ${config.primary}22`,
                  }}
                >
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: config.gradient, boxShadow: `0 0 12px ${config.primary}66` }}>
                    <Zap size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: config.primary }}>Neon Glow Active</p>
                    <p className="text-xs text-muted-foreground">UI elements glow with theme color</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
