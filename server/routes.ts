
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { TEAMS, GAME_STATUS, type GameState, type Card, type Player } from "@shared/schema";
import { v4 as uuidv4 } from 'uuid';

// Arabic Words List (100+ words)
const ARABIC_WORDS = [
  "أسد", "نمر", "فيل", "زرافة", "قرد", "صقر", "نسر", "حوت", "قرش", "تمساح",
  "سيارة", "طيارة", "قطار", "سفينة", "دراجة", "صاروخ", "غواصة", "حافلة", "تاكسي", "شاحنة",
  "توهج", "قمر", "شمس", "نجمة", "سماء", "سحاب", "مطر", "ثلج", "رعد", "برق",
  "بحر", "نهر", "جبل", "صحراء", "غابة", "جزيرة", "بركان", "كهف", "وادي", "شاطئ",
  "ذهب", "فضة", "ماس", "حديد", "نحاس", "خشب", "زجاج", "بلاستيك", "ورق", "حجر",
  "أحمر", "أزرق", "أخضر", "أصفر", "أسود", "أبيض", "برتقالي", "بني", "رمادي", "وردي",
  "تفاح", "موز", "عنب", "برتقال", "ليمون", "بطيخ", "تمر", "رمان", "تين", "زيتون",
  "بيت", "مدرسة", "مستشفى", "مسجد", "مطار", "محطة", "سوق", "مطعم", "فندق", "مكتبة",
  "كتاب", "قلم", "سبورة", "حقيبة", "ورقة", "حاسوب", "هاتف", "ساعة", "نظارة", "مفتاح",
  "ملك", "ملكة", "أمير", "جندي", "طبيب", "مهندس", "معلم", "طباخ", "طيار", "رسام",
  "سيف", "درع", "تاج", "عرش", "قلعة", "خيمة", "رمح", "قوس", "سهم", "مدفع",
  "كرة", "ملعب", "هدف", "حكم", "لاعب", "كأس", "ميدالية", "سباق", "سباحة", "ملاكمة"
];

function generateBoard(): Card[] {
  // 1. Select 25 random unique words
  const shuffledWords = [...ARABIC_WORDS].sort(() => 0.5 - Math.random());
  const selectedWords = shuffledWords.slice(0, 25);

  // 2. Determine Starting Team (Random Red or Blue)
  const startTeam = Math.random() < 0.5 ? TEAMS.RED : TEAMS.BLUE;
  const secondTeam = startTeam === TEAMS.RED ? TEAMS.BLUE : TEAMS.RED;

  // 3. Assign Types: 9 Start, 8 Second, 7 Neutral, 1 Assassin
  const types = [
    ...Array(9).fill(startTeam),
    ...Array(8).fill(secondTeam),
    ...Array(7).fill(TEAMS.NEUTRAL),
    ...Array(1).fill(TEAMS.ASSASSIN)
  ];

  // 4. Shuffle Types
  const shuffledTypes = types.sort(() => 0.5 - Math.random());

  // 5. Create Cards
  return selectedWords.map((word, index) => ({
    id: `card-${index}`,
    word,
    type: shuffledTypes[index],
    revealed: false
  }));
}

function getInitialGameState(): GameState {
  const board = generateBoard();
  
  // Calculate initial scores (words remaining)
  const redCount = board.filter(c => c.type === TEAMS.RED).length;
  const blueCount = board.filter(c => c.type === TEAMS.BLUE).length;
  
  // Starting turn is the team with more cards
  const currentTurn = redCount > blueCount ? TEAMS.RED : TEAMS.BLUE;

  return {
    status: GAME_STATUS.LOBBY, // Waiting for players to start
    currentTurn,
    board,
    scores: {
      [TEAMS.RED]: redCount,
      [TEAMS.BLUE]: blueCount
    },
    winner: null,
    log: []
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // CREATE ROOM
  app.post(api.rooms.create.path, async (req, res) => {
    try {
      // Generate a random slug (e.g., "blue-eagle") - simplified for MVP
      const adjectives = ["happy", "cool", "swift", "brave", "silent"];
      const nouns = ["tiger", "eagle", "lion", "wolf", "bear"];
      const slug = `${adjectives[Math.floor(Math.random() * adjectives.length)]}-${nouns[Math.floor(Math.random() * nouns.length)]}-${Math.floor(Math.random() * 100)}`;
      
      const gameState = getInitialGameState();
      
      const room = await storage.createRoom({
        slug,
        gameState,
        players: []
      });
      
      res.status(201).json(room);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // GET ROOM
  app.get(api.rooms.get.path, async (req, res) => {
    const room = await storage.getRoom(req.params.slug);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.json(room);
  });

  // JOIN ROOM
  app.post(api.rooms.join.path, async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.slug);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const input = api.rooms.join.input.parse(req.body);
      const playerId = uuidv4();
      
      const newPlayer: Player = {
        id: playerId,
        name: input.name,
        isReady: false
      };

      const updatedPlayers = [...room.players, newPlayer];
      
      const updatedRoom = await storage.updateRoom(room.id, room.gameState, updatedPlayers);
      
      res.json({ room: updatedRoom, playerId });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  // GAME ACTION
  app.post(api.rooms.action.path, async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.slug);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const action = api.rooms.action.input.parse(req.body);
      let gameState = { ...room.gameState };
      let players = [...room.players];
      let shouldUpdate = false;

      // Helper to add log
      const addLog = (msg: string, type: string = 'info') => {
        const log = gameState.log || [];
        log.unshift({ timestamp: Date.now(), message: msg, type });
        if (log.length > 50) log.pop();
        gameState.log = log;
      };

      switch (action.type) {
        case 'join_team': {
          const pIndex = players.findIndex(p => p.id === action.playerId);
          if (pIndex !== -1) {
            players[pIndex] = { ...players[pIndex], team: action.team, role: action.role, isReady: true };
            shouldUpdate = true;
          }
          break;
        }

        case 'start_game': {
          // Reset game state but keep players
          const newState = getInitialGameState();
          gameState = {
            ...newState,
            status: GAME_STATUS.PLAYING,
            log: []
          };
          addLog("بدأت اللعبة!", "success");
          shouldUpdate = true;
          break;
        }

        case 'reveal_card': {
          if (gameState.status !== GAME_STATUS.PLAYING) break;

          const cardIndex = gameState.board.findIndex(c => c.id === action.cardId);
          if (cardIndex === -1 || gameState.board[cardIndex].revealed) break;

          const card = gameState.board[cardIndex];
          const currentTeam = gameState.currentTurn;

          // Reveal card
          gameState.board[cardIndex].revealed = true;
          shouldUpdate = true;
          addLog(`تم كشف البطاقة: ${card.word}`, "info");

          // Game Logic
          if (card.type === TEAMS.ASSASSIN) {
            gameState.status = GAME_STATUS.GAME_OVER;
            gameState.winner = currentTeam === TEAMS.RED ? TEAMS.BLUE : TEAMS.RED; // Current team loses
            addLog(`تم كشف القاتل! الفريق ${currentTeam === TEAMS.RED ? 'الأزرق' : 'الأحمر'} فاز!`, "danger");
          } else if (card.type === TEAMS.NEUTRAL) {
            // End turn
            gameState.currentTurn = currentTeam === TEAMS.RED ? TEAMS.BLUE : TEAMS.RED;
            addLog("بطاقة محايدة. انتهى الدور.", "warning");
          } else if (card.type !== currentTeam) {
            // Picked opponent's card -> End turn + Opponent Score decreases
            gameState.scores[card.type]--;
            gameState.currentTurn = currentTeam === TEAMS.RED ? TEAMS.BLUE : TEAMS.RED;
            addLog(`أوبس! بطاقة للفريق الخصم.`, "warning");
            
            // Check win for opponent
            if (gameState.scores[card.type] === 0) {
              gameState.status = GAME_STATUS.GAME_OVER;
              gameState.winner = card.type as 'red' | 'blue';
              addLog(`الفريق ${card.type === TEAMS.RED ? 'الأحمر' : 'الأزرق'} فاز!`, "success");
            }
          } else {
            // Correct card -> Score decreases, Turn continues
            gameState.scores[currentTeam]--;
            addLog(`إجابة صحيحة!`, "success");
            
            // Check win for current team
            if (gameState.scores[currentTeam] === 0) {
              gameState.status = GAME_STATUS.GAME_OVER;
              gameState.winner = currentTeam;
              addLog(`الفريق ${currentTeam === TEAMS.RED ? 'الأحمر' : 'الأزرق'} فاز!`, "success");
            }
          }
          break;
        }

        case 'end_turn': {
          if (gameState.status !== GAME_STATUS.PLAYING) break;
          const currentTeam = gameState.currentTurn;
          gameState.currentTurn = currentTeam === TEAMS.RED ? TEAMS.BLUE : TEAMS.RED;
          addLog(`تم إنهاء الدور.`, "info");
          shouldUpdate = true;
          break;
        }

        case 'reset_game': {
          const newState = getInitialGameState();
          gameState = { ...newState, status: GAME_STATUS.LOBBY };
          shouldUpdate = true;
          addLog("تم إعادة ضبط الغرفة.", "warning");
          break;
        }
      }

      if (shouldUpdate) {
        const updatedRoom = await storage.updateRoom(room.id, gameState, players);
        res.json(updatedRoom);
      } else {
        res.json(room);
      }

    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  return httpServer;
}
