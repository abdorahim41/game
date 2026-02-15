
import { z } from 'zod';
import { rooms, insertRoomSchema, gameStateSchema, playerSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
};

export const api = {
  rooms: {
    create: {
      method: 'POST' as const,
      path: '/api/rooms' as const,
      input: z.object({}), // No input needed, auto-generates slug
      responses: {
        201: z.custom<typeof rooms.$inferSelect>(),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/rooms/:slug' as const,
      responses: {
        200: z.custom<typeof rooms.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/rooms/:slug/join' as const,
      input: z.object({ name: z.string().min(1) }),
      responses: {
        200: z.object({ 
          room: z.custom<typeof rooms.$inferSelect>(),
          playerId: z.string() 
        }),
        404: errorSchemas.notFound,
      },
    },
    action: {
      method: 'POST' as const,
      path: '/api/rooms/:slug/action' as const,
      input: z.discriminatedUnion('type', [
        z.object({ type: z.literal('join_team'), playerId: z.string(), team: z.enum(['red', 'blue']), role: z.enum(['spymaster', 'operative']) }),
        z.object({ type: z.literal('start_game') }),
        z.object({ type: z.literal('reveal_card'), cardId: z.string() }),
        z.object({ type: z.literal('end_turn') }),
        z.object({ type: z.literal('reset_game') }),
      ]),
      responses: {
        200: z.custom<typeof rooms.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
