
# Secret Words (كلمات سرية) - MVP

A responsive web game for 4 players (Red vs Blue teams) with a full RTL Arabic interface. This MVP supports local/online play using a dedicated Node.js backend for real-time state synchronization, with a Firebase-ready architecture.

## 🚀 Features

- **4 Players:** 2 Teams (Red & Blue), each with 1 Spymaster and 1 Operative.
- **RTL Arabic Interface:** Native right-to-left layout and Arabic typography.
- **5x5 Board:** 25 cards with intelligent color distribution (9/8/7/1).
- **Spymaster View:** Toggleable view to see all card colors.
- **Real-time Sync:** Instant state updates across all players via the backend.
- **Responsive Design:** Works on desktop and mobile.
- **Interactive Sounds:** Audio feedback for clicks, reveals, and game over.

## 📂 Project Structure

This project follows a modern Fullstack structure (React + Node.js) which maps to the requested files:

- **client/**: Frontend code (React, Vite, Tailwind).
  - `src/main.tsx` -> `src/main.js`
  - `src/game.tsx` -> `src/game.js` (Game Logic)
  - `src/ui.tsx` -> `src/ui.js` (Components)
  - `public/assets/` -> `assets/`
- **server/**: Backend code (Express, Node.js).
  - `routes.ts` -> Handles game state & API.
  - `storage.ts` -> Database/Memory storage.
- **shared/**: Shared types and constants.
  - `schema.ts` -> Database schema & Types.
  - `routes.ts` -> API Contract.

## 🛠 Local Setup

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The game will be available at `http://localhost:5000`.

3. **Database:**
   The app uses a built-in PostgreSQL database. It is automatically provisioned on Replit.
   To reset the schema:
   ```bash
   npm run db:push
   ```

## 🧪 Testing

Run the test suite (Unit + E2E scenarios):
```bash
npx tsx server/test.spec.ts
```

## 🔥 Firebase Setup (Optional)

The current version uses a Node.js backend for zero-config multiplayer. To switch to Firebase:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Realtime Database**.
3. Copy your config keys.
4. Update `client/src/lib/firebase.ts` (skeleton provided) with your keys:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     databaseURL: "https://YOUR_PROJECT.firebaseio.com",
     projectId: "YOUR_PROJECT",
     storageBucket: "YOUR_PROJECT.appspot.com",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
5. Deploy to Firebase Hosting:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init
   npm run build
   firebase deploy
   ```

## 📜 Credits

- **Assets:** All images and icons are AI-generated for this MVP.
- **Font:** 'Cairo' / 'Tajawal' from Google Fonts.
- **Sounds:** Placeholder sounds configured.

## 🔒 Security

- The backend validates all moves.
- Room states are isolated by unique slugs.
- No API keys are committed to the repository.

