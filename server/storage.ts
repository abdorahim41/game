
import { db } from "./db";
import { rooms, type Room, type InsertRoom, type GameState, type Player } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createRoom(room: InsertRoom): Promise<Room>;
  getRoom(slug: string): Promise<Room | undefined>;
  updateRoom(id: number, gameState: GameState, players: Player[]): Promise<Room>;
}

export class DatabaseStorage implements IStorage {
  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const [room] = await db.insert(rooms).values(insertRoom).returning();
    return room;
  }

  async getRoom(slug: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.slug, slug));
    return room;
  }

  async updateRoom(id: number, gameState: GameState, players: Player[]): Promise<Room> {
    const [updated] = await db
      .update(rooms)
      .set({ 
        gameState, 
        players, 
        lastActive: new Date() 
      })
      .where(eq(rooms.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
