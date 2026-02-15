import { useState } from "react";
import { useRoom, useJoinRoom, useGameAction, getStoredPlayerId } from "@/hooks/use-game";
import { RoleSelector } from "@/components/RoleSelector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TEAMS } from "@shared/schema";
import { Loader2, Copy, Play, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface LobbyProps {
  slug: string;
}

export default function Lobby({ slug }: LobbyProps) {
  const { data: room, isLoading } = useRoom(slug);
  const joinRoom = useJoinRoom(slug);
  const gameAction = useGameAction(slug);
  const [name, setName] = useState("");
  const { toast } = useToast();
  
  const myPlayerId = getStoredPlayerId(slug);
  const myPlayer = room?.players.find((p: any) => p.id === myPlayerId);
  const isRegistered = !!myPlayer;

  // Derive if ready to start
  const redSpymaster = room?.players.find((p: any) => p.team === TEAMS.RED && p.role === 'spymaster');
  const blueSpymaster = room?.players.find((p: any) => p.team === TEAMS.BLUE && p.role === 'spymaster');
  // For MVP, we allow start if at least 1 person is on each team, or debug mode
  const canStart = (redSpymaster && blueSpymaster) || (room?.players.length ?? 0) >= 4;

  const handleCopy = () => {
    navigator.clipboard.writeText(slug);
    toast({ description: "تم نسخ رمز الغرفة" });
  };

  const handleJoinGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    joinRoom.mutate({ name });
  };

  const handleSelectRole = (team: 'red' | 'blue', role: 'spymaster' | 'operative') => {
    if (!isRegistered || !myPlayerId) return;
    gameAction.mutate({ 
      type: 'join_team', 
      playerId: myPlayerId, 
      team, 
      role 
    });
  };

  const handleStartGame = () => {
    gameAction.mutate({ type: 'start_game' });
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background text-primary">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 text-center p-4">
        <h1 className="text-2xl font-bold">الغرفة غير موجودة</h1>
        <Button onClick={() => window.location.href = "/"}>العودة للرئيسية</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 flex flex-col items-center pt-10" dir="rtl">
      
      {/* HEADER */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">غرفة الانتظار</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-muted-foreground text-sm">رمز الغرفة:</span>
            <Badge variant="outline" className="font-mono text-base px-3 py-1 bg-secondary/50 cursor-pointer hover:bg-secondary" onClick={handleCopy}>
              {slug}
              <Copy className="w-3 h-3 mr-2" />
            </Badge>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => window.location.href = "/"}>
          <ArrowRight className="ml-2 w-4 h-4" />
          خروج
        </Button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl space-y-8"
      >
        {/* REGISTRATION STEP */}
        {!isRegistered ? (
          <Card className="max-w-md mx-auto border-primary/20 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-center text-xl">انضم للعبة</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleJoinGame} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">اسمك المستعار</label>
                  <Input 
                    placeholder="اكتب اسمك..." 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-lg h-12 bg-background/50"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg font-bold"
                  disabled={joinRoom.isPending || !name}
                >
                  {joinRoom.isPending ? <Loader2 className="animate-spin ml-2" /> : null}
                  دخول الغرفة
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          /* TEAM SELECTION STEP */
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-xl">مرحباً، <span className="font-bold text-primary">{myPlayer.name}</span></h2>
              <p className="text-muted-foreground">اختر فريقك ودورك لبدء اللعب</p>
            </div>

            <RoleSelector 
              onJoin={handleSelectRole}
              players={room.players}
              currentPlayerId={myPlayerId}
            />

            <div className="flex justify-center pt-8">
              <Button 
                size="lg" 
                className={canStart ? "animate-pulse shadow-[0_0_20px_rgba(59,130,246,0.5)]" : "opacity-50"}
                onClick={handleStartGame}
                disabled={!canStart || gameAction.isPending}
              >
                {gameAction.isPending ? (
                  <Loader2 className="ml-2 animate-spin" />
                ) : (
                  <Play className="ml-2 fill-current" />
                )}
                ابدأ اللعبة {canStart ? "" : "(بانتظار القادة)"}
              </Button>
            </div>
            
            <div className="text-center text-xs text-muted-foreground mt-4">
               ملاحظة: اللعبة تتطلب قائداً لكل فريق على الأقل للبدء.
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
