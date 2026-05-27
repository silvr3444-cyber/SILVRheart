import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Shell } from "@/components/layout/Shell";
import { ThemeProvider } from "@/hooks/use-theme";

// Pages
import Home from "@/pages/home";
import Discover from "@/pages/discover";
import Matches from "@/pages/matches";
import Chat from "@/pages/chat";
import Feed from "@/pages/feed";
import ProfileDetail from "@/pages/profile";
import EditProfile from "@/pages/edit-profile";
import Trending from "@/pages/trending";
import Explore from "@/pages/explore";
import Squads from "@/pages/squads";
import SquadDetail from "@/pages/squad-detail";
import Events from "@/pages/events";
import Rooms from "@/pages/rooms";
import Marketplace from "@/pages/marketplace";

const queryClient = new QueryClient();

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/discover" component={Discover} />
        <Route path="/matches" component={Matches} />
        <Route path="/chat/:matchId" component={Chat} />
        <Route path="/feed" component={Feed} />
        <Route path="/profile/edit" component={EditProfile} />
        <Route path="/profile/:id" component={ProfileDetail} />
        <Route path="/trending" component={Trending} />
        <Route path="/explore" component={Explore} />
        <Route path="/squads" component={Squads} />
        <Route path="/squads/:id" component={SquadDetail} />
        <Route path="/events" component={Events} />
        <Route path="/rooms" component={Rooms} />
        <Route path="/marketplace" component={Marketplace} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
