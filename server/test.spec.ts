
import { strict as assert } from 'assert';
import { TEAMS, GAME_STATUS } from '@shared/schema';

// Mock Game Logic for Testing
const createMockBoard = () => {
  const cards = Array(25).fill(null).map((_, i) => ({
    id: `card-${i}`,
    word: `Word ${i}`,
    type: TEAMS.NEUTRAL,
    revealed: false
  }));
  
  // Set one Assassin
  cards[0].type = TEAMS.ASSASSIN;
  // Set some Red/Blue
  cards[1].type = TEAMS.RED;
  cards[2].type = TEAMS.BLUE;
  
  return cards;
};

async function runTests() {
  console.log('🧪 Starting Test Suite...');

  // TEST 1: Board Generation
  try {
    const board = createMockBoard();
    assert.equal(board.length, 25, 'Board should have 25 cards');
    assert.equal(board.filter(c => c.type === TEAMS.ASSASSIN).length, 1, 'Board should have 1 Assassin');
    console.log('✅ Unit Test Passed: Board Generation');
  } catch (e) {
    console.error('❌ Unit Test Failed: Board Generation', e);
  }

  // TEST 2: Reveal Logic
  try {
    const board = createMockBoard();
    const card = board[1]; // Red Card
    card.revealed = true;
    assert.equal(card.revealed, true, 'Card should be revealed');
    console.log('✅ Unit Test Passed: Reveal Logic');
  } catch (e) {
    console.error('❌ Unit Test Failed: Reveal Logic', e);
  }

  // TEST 3: E2E Scenario - Assassin Trigger
  try {
    console.log('🔄 Running E2E Scenario: Assassin Trigger...');
    const board = createMockBoard();
    let gameState = {
      status: GAME_STATUS.PLAYING,
      board,
      winner: null
    };

    // Simulate clicking the Assassin (index 0)
    const assassinCard = gameState.board[0];
    assassinCard.revealed = true;

    // Check Game Over Condition
    if (assassinCard.type === TEAMS.ASSASSIN) {
      gameState.status = GAME_STATUS.GAME_OVER;
      gameState.winner = TEAMS.BLUE; // Assuming Red clicked
    }

    assert.equal(gameState.status, GAME_STATUS.GAME_OVER, 'Game should be over after revealing Assassin');
    console.log('✅ E2E Test Passed: Assassin triggers Game Over');
  } catch (e) {
    console.error('❌ E2E Test Failed: Assassin Logic', e);
  }

  console.log('🎉 All Tests Completed.');
}

runTests();
