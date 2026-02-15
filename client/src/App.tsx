import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Lobby from "@/pages/Lobby";
import Game from "@/pages/Game";
import { useRoom } from "@/hooks/use-game";
import { GAME_STATUS } from "@shared/schema";
import { Loader2 } from "lucide-react";

// Wrapper to decide between Lobby and Game view based on room state
function RoomWrapper({ params }: { params: { slug: string } }) {
  const { data: room, isLoading } = useRoom(params.slug);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background text-foreground">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!room) return <NotFound />;

  // If game hasn't started, show lobby. Otherwise show game board.
  if (room.gameState.status === GAME_STATUS.LOBBY) {
    return <Lobby slug={params.slug} />;
  }

  return <Game slug={params.slug} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/room/:slug" component={RoomWrapper} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div dir="rtl" className="min-h-screen bg-background font-sans antialiased">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
