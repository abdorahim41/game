import { TEAMS } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TeamScoreProps {
  redScore: number;
  blueScore: number;
  currentTurn: string;
}

export function TeamScore({ redScore, blueScore, currentTurn }: TeamScoreProps) {
  return (
    <div className="flex items-center justify-center gap-8 md:gap-16 w-full max-w-2xl mx-auto mb-8">
      {/* RED TEAM */}
      <div className={cn(
        "flex flex-col items-center px-6 py-4 rounded-2xl transition-all duration-300 border-2",
        currentTurn === TEAMS.RED 
          ? "bg-red-500/10 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)] scale-110" 
          : "bg-background border-transparent opacity-70 scale-90"
      )}>
        <span className="text-red-500 font-bold text-sm md:text-base mb-1">الفريق الأحمر</span>
        <span className="text-4xl md:text-6xl font-black text-red-500 tabular-nums">
          {redScore}
        </span>
      </div>

      {/* VS / TURN INDICATOR */}
      <div className="flex flex-col items-center">
        <div className="text-xs text-muted-foreground uppercase tracking-widest mb-2">الدور</div>
        {currentTurn === TEAMS.RED ? (
          <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
        ) : (
          <div className="w-4 h-4 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
        )}
      </div>

      {/* BLUE TEAM */}
      <div className={cn(
        "flex flex-col items-center px-6 py-4 rounded-2xl transition-all duration-300 border-2",
        currentTurn === TEAMS.BLUE
          ? "bg-blue-500/10 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)] scale-110" 
          : "bg-background border-transparent opacity-70 scale-90"
      )}>
        <span className="text-blue-500 font-bold text-sm md:text-base mb-1">الفريق الأزرق</span>
        <span className="text-4xl md:text-6xl font-black text-blue-500 tabular-nums">
          {blueScore}
        </span>
      </div>
    </div>
  );
}
