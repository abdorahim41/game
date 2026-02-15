import { useEffect, useState } from "react";
import { useRoom, useGameAction, getStoredPlayerId } from "@/hooks/use-game";
import { GameCard } from "@/components/GameCard";
import { TeamScore } from "@/components/TeamScore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TEAMS, GAME_STATUS } from "@shared/schema";
import { Loader2, Eye, EyeOff, Flag, RefreshCw } from "lucide-react";
import confetti from "canvas-confetti";
import useSound from "use-sound";
import { motion, AnimatePresence } from "framer-motion";

// Helper for Arabic gamestates
const STATUS_TEXT = {
  [GAME_STATUS.PLAYING]: "اللعب جارٍ",
  [GAME_STATUS.GAME_OVER]: "انتهت اللعبة",
  [GAME_STATUS.LOBBY]: "في الانتظار"
};

interface GameProps {
  slug: string;
}

export default function Game({ slug }: GameProps) {
  const { data: room, isLoading } = useRoom(slug);
  const gameAction = useGameAction(slug);
  const myPlayerId = getStoredPlayerId(slug);
  const [isDebugSpymaster, setIsDebugSpymaster] = useState(false);

  // Play sounds (placeholders - would need actual assets)
  // const [playReveal] = useSound('/assets/sounds/reveal.mp3');
  // const [playWin] = useSound('/assets/sounds/win.mp3');

  // Derived State
  const myPlayer = room?.players.find((p: any) => p.id === myPlayerId);
  const isRealSpymaster = myPlayer?.role === 'spymaster';
  const isSpymasterView = isRealSpymaster || isDebugSpymaster;
  const isMyTurn = room?.gameState.currentTurn === myPlayer?.team;
  const canInteract = myPlayer?.role === 'operative' && isMyTurn && room?.gameState.status === GAME_STATUS.PLAYING;

  // Confetti on win
  useEffect(() => {
    if (room?.gameState.status === GAME_STATUS.GAME_OVER) {
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#ef4444', '#3b82f6']
        });
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#ef4444', '#3b82f6']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [room?.gameState.status]);

  if (isLoading || !room) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  const { board, scores, currentTurn, status, winner } = room.gameState;

  const handleCardClick = (cardId: string) => {
    if (!canInteract) return;
    // playReveal();
    gameAction.mutate({ type: 'reveal_card', cardId });
  };

  const handleEndTurn = () => {
    gameAction.mutate({ type: 'end_turn' });
  };

  const handleReset = () => {
    gameAction.mutate({ type: 'reset_game' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20" dir="rtl">
      
      {/* TOP BAR */}
      <div className="border-b border-border/50 bg-background/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="text-xl font-bold bg-gradient-to-r from-red-500 to-blue-500 bg-clip-text text-transparent">
               كلمات سرية
             </div>
             <Badge variant="outline" className="hidden md:flex">{slug}</Badge>
          </div>

          <div className="flex items-center gap-2">
            {!isRealSpymaster && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsDebugSpymaster(!isDebugSpymaster)}
                className="text-xs text-muted-foreground"
              >
                {isDebugSpymaster ? <EyeOff className="w-4 h-4 mr-1"/> : <Eye className="w-4 h-4 mr-1"/>}
                {isDebugSpymaster ? "إخفاء الجواسيس" : "كشف الجواسيس"}
              </Button>
            )}
            <Badge variant={status === GAME_STATUS.PLAYING ? "default" : "secondary"}>
              {STATUS_TEXT[status]}
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        
        {/* GAME OVER OVERLAY */}
        <AnimatePresence>
          {status === GAME_STATUS.GAME_OVER && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              <div className="bg-card border border-border p-8 rounded-2xl max-w-md w-full text-center space-y-6 shadow-2xl">
                <h2 className="text-4xl font-black">
                  فاز {winner === TEAMS.RED ? <span className="text-red-500">الفريق الأحمر</span> : <span className="text-blue-500">الفريق الأزرق</span>}!
                </h2>
                <div className="text-6xl">🏆</div>
                <Button size="lg" onClick={handleReset} className="w-full text-lg font-bold">
                  <RefreshCw className="mr-2 w-5 h-5" />
                  لعبة جديدة
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCORE BOARD */}
        <TeamScore redScore={scores[TEAMS.RED]} blueScore={scores[TEAMS.BLUE]} currentTurn={currentTurn} />

        {/* ROLE INDICATOR */}
        <div className="flex justify-center mb-6">
          <div className="px-4 py-2 bg-secondary/50 rounded-full text-sm font-medium flex items-center gap-2">
             <span>أنت تلعب كـ:</span>
             <span className={cn(
               "font-bold",
               myPlayer?.team === TEAMS.RED ? "text-red-500" : "text-blue-500"
             )}>
               {myPlayer?.role === 'spymaster' ? 'قائد الجواسيس' : 'عميل سري'}
             </span>
             {canInteract && <span className="bg-green-500/20 text-green-500 text-xs px-2 py-0.5 rounded animate-pulse">دورك!</span>}
          </div>
        </div>

        {/* GAME GRID */}
        <div className="grid grid-cols-5 gap-2 md:gap-4 max-w-4xl mx-auto mb-12">
          {board.map((card: any) => (
            <GameCard
              key={card.id}
              card={card}
              isSpymaster={isSpymasterView}
              canClick={canInteract}
              onClick={() => handleCardClick(card.id)}
            />
          ))}
        </div>

        {/* CONTROLS */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex gap-4">
           {canInteract && (
             <Button 
               size="lg" 
               variant="secondary"
               className="shadow-xl border-2 border-border hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive transition-all"
               onClick={handleEndTurn}
               disabled={gameAction.isPending}
             >
               <Flag className="ml-2 w-5 h-5" />
               إنهاء الدور
             </Button>
           )}
        </div>

      </div>
    </div>
  );
}

// Utility for merging classes
function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}
