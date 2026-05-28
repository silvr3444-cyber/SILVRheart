import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Heart, Home, Compass, User, Flame, Map, Users, Calendar, Radio, ShoppingBag, MessageCircle, LogIn, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHealthCheck } from "@workspace/api-client-react";
import { Show } from "@clerk/react";

export function Shell({ children }: { children: ReactNode }) {
  const { data: health } = useHealthCheck({ query: { refetchInterval: 30000 } });

  return (
    <div className="flex h-screen bg-background w-full overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
            SILVRheart
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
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

        {/* Auth section at bottom */}
        <div className="p-4 border-t border-border space-y-2">
          <Show when="signed-out">
            <Link href="/sign-in">
              <button className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors">
                <LogIn size={16} /> Sign In
              </button>
            </Link>
            <Link href="/sign-up">
              <button className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted text-foreground font-semibold text-sm hover:bg-muted/80 transition-colors">
                <UserPlus size={16} /> Join Free
              </button>
            </Link>
          </Show>
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1 pt-1">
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
        {/* Mobile header */}
        <div className="md:hidden p-4 border-b border-border bg-card sticky top-0 z-10 flex justify-between items-center">
          <Link href="/" className="font-display text-xl font-bold text-primary">
            SILVRheart
          </Link>
          <div className="flex items-center gap-2">
            {/* Chat icon */}
            <Link href="/matches">
              <button className="p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors relative" aria-label="Chat">
                <MessageCircle size={20} className="text-foreground" />
              </button>
            </Link>
            {/* Live indicator */}
            <Link href="/rooms">
              <button className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-red-500/10 text-red-500 text-xs font-bold hover:bg-red-500/20 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                LIVE
              </button>
            </Link>
            {/* Auth */}
            <Show when="signed-out">
              <Link href="/sign-in">
                <button className="p-2 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors">
                  <LogIn size={18} className="text-primary" />
                </button>
              </Link>
            </Show>
            <span className={cn("w-2 h-2 rounded-full", health?.status === "ok" ? "bg-green-500" : "bg-muted")} />
          </div>
        </div>
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-card flex justify-around p-3 z-50 overflow-x-auto no-scrollbar">
        <MobileNavItem href="/discover" icon={<Compass size={22} />} />
        <MobileNavItem href="/matches" icon={<MessageCircle size={22} />} />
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
