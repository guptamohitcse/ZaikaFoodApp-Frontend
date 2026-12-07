export const GAME_CONSTANTS = {
  INITIAL_LIVES: 3,
  BASE_SPEED: 165, // px/sec
  SPEED_INCREMENT_PER_10_PTS: 24,
  HIGH_SCORE_KEY: 'zaika_slice_catch_high_score',
};

export function createInitialGameState(width = 480) {
  return {
    score: 0,
    combo: 0,
    lives: GAME_CONSTANTS.INITIAL_LIVES,
    gameOver: false,
    paused: false,
    trayX: width / 2,
    items: [],
    spawnTimer: 0,
  };
}

export function applyCatchResult(state, itemKind) {
  if (state.gameOver) return state;

  if (itemKind === 'hazard') {
    const nextLives = Math.max(0, state.lives - 1);
    return {
      ...state,
      combo: 0,
      lives: nextLives,
      gameOver: nextLives === 0,
    };
  }

  const nextCombo = state.combo + 1;
  const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 3));
  const points = (itemKind === 'pizza' ? 2 : 1) * multiplier;
  return {
    ...state,
    score: state.score + points,
    combo: nextCombo,
  };
}

export function computeFallSpeed(score, reducedMotion = false) {
  const tier = Math.floor(score / 10);
  const raw = GAME_CONSTANTS.BASE_SPEED + tier * GAME_CONSTANTS.SPEED_INCREMENT_PER_10_PTS;
  return reducedMotion ? raw * 0.65 : raw;
}

export function readHighScore() {
  try {
    const raw = window.localStorage.getItem(GAME_CONSTANTS.HIGH_SCORE_KEY);
    return raw ? Math.max(0, Number(raw) || 0) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score) {
  try {
    const prev = readHighScore();
    if (score > prev) {
      window.localStorage.setItem(GAME_CONSTANTS.HIGH_SCORE_KEY, String(score));
      return score;
    }
    return prev;
  } catch {
    return score;
  }
}
