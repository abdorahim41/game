import { motion } from "framer-motion";
import { TEAMS, type Card } from "@shared/schema";
import { cn } from "@/lib/utils";

interface GameCardProps {
  card: Card;
  isSpymaster: boolean;
  canClick: boolean;
  onClick: () => void;
}

export function GameCard({ card, isSpymaster, canClick, onClick }: GameCardProps) {
  // Visual state
  const isRevealed = card.revealed;

  // Spymaster sees the color immediately (opacity logic handled in styles)
  // Operative sees beige until revealed.
  
  const getCardColor = (type: string, revealed: boolean, spymaster: boolean) => {
    if (!revealed && !spymaster) return "bg-neutral-200 hover:bg-neutral-300"; // Hidden for operative
    
    // Revealed OR Spymaster view
    switch (type) {
      case TEAMS.RED: return "bg-red-500 border-red-600";
      case TEAMS.BLUE: return "bg-blue-500 border-blue-600";
      case TEAMS.ASSASSIN: return "bg-slate-900 border-slate-950 text-white";
      case TEAMS.NEUTRAL: return "bg-amber-100 border-amber-200 text-amber-900";
      default: return "bg-neutral-200";
    }
  };

  const baseClasses = "relative w-full aspect-[4/3] rounded-xl flex items-center justify-center text-center p-2 cursor-pointer shadow-md transition-all duration-300 select-none";
  const colorClasses = getCardColor(card.type, isRevealed, isSpymaster);
  
  // Spymaster overlay for unrevealed cards to differentiate
  const spymasterOpacity = isSpymaster && !isRevealed ? "opacity-60 hover:opacity-80" : "opacity-100";
  
  return (
    <div className="perspective-1000 h-full w-full" onClick={canClick && !isRevealed ? onClick : undefined}>
      <motion.div
        className={cn(
          "relative w-full h-full transform-style-3d transition-transform duration-500",
          isRevealed ? "rotate-y-180" : ""
        )}
        initial={false}
        animate={{ rotateY: isRevealed ? 180 : 0 }}
      >
        {/* FRONT (Unrevealed) */}
        <div 
          className={cn(
            baseClasses,
            "absolute inset-0 backface-hidden z-20 border-b-4",
            isSpymaster 
              ? `${colorClasses} ${spymasterOpacity} border-dashed border-4` 
              : "bg-neutral-100 border-neutral-300 hover:-translate-y-1 hover:shadow-lg text-slate-800"
          )}
        >
           <span className="font-bold text-lg md:text-xl lg:text-2xl drop-shadow-sm">{card.word}</span>
           {/* Decorative pattern for unrevealed cards */}
           {!isSpymaster && (
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-black to-transparent pointer-events-none rounded-xl" />
           )}
        </div>

        {/* BACK (Revealed) */}
        <div 
          className={cn(
            baseClasses,
            "absolute inset-0 backface-hidden rotate-y-180 z-10 border-b-4",
            colorClasses,
            "flex flex-col items-center justify-center"
          )}
        >
          {card.type === TEAMS.ASSASSIN && (
             <span className="text-4xl mb-2">☠️</span>
          )}
          <span className={cn(
            "font-bold text-lg md:text-xl",
            card.type === TEAMS.ASSASSIN ? "text-white" : "text-white/90",
            card.type === TEAMS.NEUTRAL ? "text-slate-600" : ""
          )}>
            {card.word}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
