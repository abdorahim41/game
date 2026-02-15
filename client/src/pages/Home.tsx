import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateRoom } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowLeft, Plus } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [, setLocation] = useLocation();
  const createRoom = useCreateRoom();
  const [roomCode, setRoomCode] = useState("");

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      setLocation(`/room/${roomCode.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0a0a0e] to-black flex items-center justify-center p-4 text-center rtl" dir="rtl">
      
      <div className="max-w-md w-full space-y-8">
        {/* LOGO AREA */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-2"
        >
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-red-500 to-blue-600 rounded-3xl rotate-12 flex items-center justify-center shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)] mb-6">
            <span className="text-4xl font-black text-white -rotate-12">؟</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-white to-blue-500 pb-2">
            كلمات سرية
          </h1>
          <p className="text-muted-foreground text-lg">
            لعبة التجسس والذكاء الجماعي
          </p>
        </motion.div>

        <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
          <CardContent className="pt-6 space-y-6">
            
            {/* JOIN ROOM */}
            <form onSubmit={handleJoin} className="space-y-3">
              <label className="text-sm font-medium text-slate-300 block text-right">
                لديك رمز غرفة؟
              </label>
              <div className="flex gap-2">
                <Input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="مثال: cool-tiger"
                  className="bg-black/20 border-white/10 text-center text-lg h-12 tracking-widest focus:border-blue-500/50"
                  dir="ltr"
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="h-12 w-12 shrink-0 bg-white/10 hover:bg-white/20"
                  disabled={!roomCode}
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </div>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#0f1115] px-2 text-muted-foreground">أو</span>
              </div>
            </div>

            {/* CREATE ROOM */}
            <Button 
              onClick={() => createRoom.mutate()}
              disabled={createRoom.isPending}
              className="w-full h-14 text-lg font-bold bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-500 hover:to-blue-500 shadow-lg hover:shadow-blue-500/20 transition-all"
            >
              {createRoom.isPending ? (
                <>
                  <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                  جاري الإنشاء...
                </>
              ) : (
                <>
                  <Plus className="ml-2 h-5 w-5" />
                  إنشاء غرفة جديدة
                </>
              )}
            </Button>

          </CardContent>
        </Card>

        <div className="text-xs text-muted-foreground/50">
          مشروع MVP للعبة جماعية • 4 لاعبين
        </div>
      </div>
    </div>
  );
}
