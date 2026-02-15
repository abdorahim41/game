import { Button } from "@/components/ui/button";
import { TEAMS } from "@shared/schema";
import { User, Shield, Users, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoleSelectorProps {
  onJoin: (team: 'red' | 'blue', role: 'spymaster' | 'operative') => void;
  players: any[]; // Using any for simplicity in component props, but derived from schema
  currentPlayerId?: string | null;
}

export function RoleSelector({ onJoin, players, currentPlayerId }: RoleSelectorProps) {
  
  const getPlayerInRole = (team: string, role: string) => {
    return players.find(p => p.team === team && p.role === role);
  };

  const isSlotTaken = (team: string, role: string) => !!getPlayerInRole(team, role);

  const renderSlot = (team: 'red' | 'blue', role: 'spymaster' | 'operative', label: string, Icon: any) => {
    const player = getPlayerInRole(team, role);
    const isTaken = !!player;
    const isMe = player?.id === currentPlayerId;
    
    const teamColor = team === TEAMS.RED ? "red" : "blue";
    const borderColor = team === TEAMS.RED ? "border-red-500/20" : "border-blue-500/20";
    const bgColor = team === TEAMS.RED ? "bg-red-500/5" : "bg-blue-500/5";
    const hoverColor = team === TEAMS.RED ? "hover:bg-red-500/10 hover:border-red-500/50" : "hover:bg-blue-500/10 hover:border-blue-500/50";

    return (
      <div 
        onClick={() => !isTaken && onJoin(team, role)}
        className={cn(
          "relative flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-200",
          borderColor,
          bgColor,
          !isTaken && "cursor-pointer",
          !isTaken && hoverColor,
          isMe && "ring-2 ring-offset-2 ring-offset-background",
          isMe && (team === TEAMS.RED ? "ring-red-500" : "ring-blue-500")
        )}
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            team === TEAMS.RED ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500"
          )}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm">{label}</span>
            <span className="text-xs text-muted-foreground">
              {isTaken ? player.name : "شاغر - اضغط للانضمام"}
            </span>
          </div>
        </div>
        
        {isTaken && (
          <div className="flex items-center gap-2">
            {isMe && <span className="text-[10px] font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">أنا</span>}
            <div className={cn("w-2 h-2 rounded-full", team === TEAMS.RED ? "bg-red-500" : "bg-blue-500")} />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl mx-auto">
      {/* RED TEAM */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-red-500/20">
          <Shield className="w-5 h-5 text-red-500" />
          <h3 className="font-bold text-red-500">الفريق الأحمر</h3>
        </div>
        <div className="space-y-3">
          {renderSlot(TEAMS.RED, 'spymaster', 'قائد الجواسيس', Eye)}
          {renderSlot(TEAMS.RED, 'operative', 'عميل سري', User)}
        </div>
      </div>

      {/* BLUE TEAM */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-blue-500/20">
          <Shield className="w-5 h-5 text-blue-500" />
          <h3 className="font-bold text-blue-500">الفريق الأزرق</h3>
        </div>
        <div className="space-y-3">
          {renderSlot(TEAMS.BLUE, 'spymaster', 'قائد الجواسيس', Eye)}
          {renderSlot(TEAMS.BLUE, 'operative', 'عميل سري', User)}
        </div>
      </div>
    </div>
  );
}
