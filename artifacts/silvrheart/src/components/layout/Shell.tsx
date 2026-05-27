import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Heart, Home, Compass, User, Flame, Sun, Moon, Map, Users, Calendar, Radio, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHealthCheck } from "@workspace/api-client-react";
import { useTheme } from "@/hooks/use-theme";

export function Shell({ children }: { children: ReactNode }) {
  const { data: health } = useHealthCheck({ query: { refetchInterval: 30000 } });
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-screen bg-background w-full overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
            SILVRheart
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <NavItem href="/discover" icon={<Compass size={20} />} label="Discover" />
          <NavItem href="/matches" icon={<Heart size={20} />} label="Matches" />
          <NavItem href="/feed" icon={<Home size={20} />} label="Feed" />
          <NavItem href="/explore" icon={<Map size={20} />} label="Explore" />
          <NavItem href="/trending" icon={<Flame size={20} />} label="Trending" />
          <NavItem href="/squads" icon={<Users size={20} />} label="Squads" />
          <NavItem href="/events" icon={<Calendar size={20} />} label="Events" />
          <NavItem href="/rooms" icon={<Radio size={20} />} label="Rooms" />
          <NavItem href="/marketplace" icon={<ShoppingBag size={20} />} label="Marketplace" />
          <NavItem href="/profile/1" icon={<User size={20} />} label="Profile" />
        </nav>
        <div className="p-4 border-t border-border space-y-3">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-sm font-medium text-foreground"
          >
            <span>{theme === "light" ? "Light mode" : "Dark mode"}</span>
            {theme === "light" ? <Sun size={16} className="text-primary" /> : <Moon size={16} className="text-primary" />}
          </button>
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span>Status</span>
            <div className="flex items-center gap-1.5">
              <span className={cn("w-2 h-2 rounded-full", health?.status === "ok" ? "bg-green-500" : "bg-muted")} />
              {health?.status === "ok" ? "Online" : "Connecting..."}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto pb-16 md:pb-0 relative">
        <div className="md:hidden p-4 border-b border-border bg-card sticky top-0 z-10 flex justify-between items-center">
          <Link href="/" className="font-display text-xl font-bold text-primary">
            SILVRheart
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors text-foreground"
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Sun size={18} className="text-primary" /> : <Moon size={18} className="text-primary" />}
            </button>
            <span className={cn("w-2 h-2 rounded-full", health?.status === "ok" ? "bg-green-500" : "bg-muted")} />
          </div>
        </div>
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-card flex justify-around p-3 z-50 overflow-x-auto no-scrollbar">
        <MobileNavItem href="/discover" icon={<Compass size={22} />} />
        <MobileNavItem href="/matches" icon={<Heart size={22} />} />
        <MobileNavItem href="/feed" icon={<Home size={22} />} />
        <MobileNavItem href="/squads" icon={<Users size={22} />} />
        <MobileNavItem href="/events" icon={<Calendar size={22} />} />
        <MobileNavItem href="/rooms" icon={<Radio size={22} />} />
        <MobileNavItem href="/marketplace" icon={<ShoppingBag size={22} />} />
        <MobileNavItem href="/profile/1" icon={<User size={22} />} />
      </nav>
    </div>
  );
}

function NavItem({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  const [location] = useLocation();
  const active = location === href || location.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function MobileNavItem({ href, icon }: { href: string; icon: ReactNode }) {
  const [location] = useLocation();
  const active = location === href || location.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        "p-2 rounded-full transition-colors",
        active ? "text-primary bg-primary/10" : "text-muted-foreground"
      )}
    >
      {icon}
    </Link>
  );
}
