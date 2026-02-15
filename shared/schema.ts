
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Game Constants
export const TEAMS = {
  RED: 'red',
  BLUE: 'blue',
  NEUTRAL: 'neutral',
  ASSASSIN: 'assassin'
} as const;

export const GAME_STATUS = {
  LOBBY: 'lobby',
  PLAYING: 'playing',
  GAME_OVER: 'game_over'
} as const;

// Types for JSONB columns
export const cardSchema = z.object({
  id: z.string(),
  word: z.string(),
  type: z.enum([TEAMS.RED, TEAMS.BLUE, TEAMS.NEUTRAL, TEAMS.ASSASSIN]),
  revealed: z.boolean(),
});

export const playerSchema = z.object({
  id: z.string(),
  name: z.string(),
  team: z.enum([TEAMS.RED, TEAMS.BLUE]).optional(),
  role: z.enum(['spymaster', 'operative']).optional(),
  isReady: z.boolean(),
});

export const gameStateSchema = z.object({
  status: z.enum([GAME_STATUS.LOBBY, GAME_STATUS.PLAYING, GAME_STATUS.GAME_OVER]),
  currentTurn: z.enum([TEAMS.RED, TEAMS.BLUE]),
  board: z.array(cardSchema),
  scores: z.object({
    [TEAMS.RED]: z.number(),
    [TEAMS.BLUE]: z.number(),
  }),
  winner: z.enum([TEAMS.RED, TEAMS.BLUE]).nullable().optional(),
  log: z.array(z.object({
    timestamp: z.number(),
    message: z.string(),
    type: z.string(),
  })).optional(),
});

// Database Tables
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(), // The room code (e.g., "cool-tiger")
  gameState: jsonb("game_state").$type<z.infer<typeof gameStateSchema>>().notNull(),
  players: jsonb("players").$type<z.infer<typeof playerSchema>[]>().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  lastActive: timestamp("last_active").defaultNow(),
});

export const insertRoomSchema = createInsertSchema(rooms).pick({
  slug: true,
  gameState: true,
  players: true
});

// Explicit Types
export type Room = typeof rooms.$inferSelect;
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type GameState = z.infer<typeof gameStateSchema>;
export type Player = z.infer<typeof playerSchema>;
export type Card = z.infer<typeof cardSchema>;

// API Request/Response Types
export type CreateRoomResponse = Room;
export type JoinRoomRequest = { name: string; };
export type JoinRoomResponse = { room: Room; playerId: string };
export type UpdateGameRequest = Partial<GameState>;
export type ActionRequest = 
  | { type: 'join_team'; playerId: string; team: 'red' | 'blue'; role: 'spymaster' | 'operative' }
  | { type: 'start_game'; }
  | { type: 'reveal_card'; cardId: string; }
  | { type: 'end_turn'; }
  | { type: 'reset_game'; };
