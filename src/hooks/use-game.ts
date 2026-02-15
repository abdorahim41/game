import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { GameState, JoinRoomRequest, ActionRequest } from "@shared/schema";

// Helper to get player ID from local storage
export const getStoredPlayerId = (roomSlug: string) => {
  return localStorage.getItem(`secret_words_player_${roomSlug}`);
};

export const setStoredPlayerId = (roomSlug: string, playerId: string) => {
  localStorage.setItem(`secret_words_player_${roomSlug}`, playerId);
};

// --- HOOKS ---

export function useCreateRoom() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.rooms.create.path, {
        method: api.rooms.create.method,
      });
      if (!res.ok) throw new Error("فشل إنشاء الغرفة");
      return api.rooms.create.responses[201].parse(await res.json());
    },
    onSuccess: (room) => {
      toast({
        title: "تم إنشاء الغرفة بنجاح",
        description: `رمز الغرفة: ${room.slug}`,
      });
      setLocation(`/room/${room.slug}`);
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "حدث خطأ أثناء إنشاء الغرفة. حاول مرة أخرى.",
      });
    },
  });
}

export function useRoom(slug: string) {
  return useQuery({
    queryKey: [api.rooms.get.path, slug],
    queryFn: async () => {
      const url = buildUrl(api.rooms.get.path, { slug });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("فشل تحميل الغرفة");
      return api.rooms.get.responses[200].parse(await res.json());
    },
    refetchInterval: 1000, // Polling every 1s for "real-time" feel
  });
}

export function useJoinRoom(slug: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: JoinRoomRequest) => {
      const url = buildUrl(api.rooms.join.path, { slug });
      const validated = api.rooms.join.input.parse(data);
      const res = await fetch(url, {
        method: api.rooms.join.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("الغرفة غير موجودة");
        throw new Error("فشل الانضمام");
      }
      return api.rooms.join.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      setStoredPlayerId(slug, data.playerId);
      queryClient.invalidateQueries({ queryKey: [api.rooms.get.path, slug] });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: error.message,
      });
    },
  });
}

export function useGameAction(slug: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (action: ActionRequest) => {
      const url = buildUrl(api.rooms.action.path, { slug });
      // Validate with discriminate union in routes/schema manually or just trust types here as Zod checks on backend
      const res = await fetch(url, {
        method: api.rooms.action.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "فشل تنفيذ الإجراء");
      }
      return api.rooms.action.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Immediate refetch for snappier UI
      queryClient.invalidateQueries({ queryKey: [api.rooms.get.path, slug] });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: error.message,
      });
    },
  });
}
