// SQLiteデータベーススキーマ定義

export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    winner TEXT CHECK(winner IN ('X', 'O', NULL)),
    is_draw INTEGER NOT NULL DEFAULT 0,
    moves INTEGER NOT NULL,
    duration INTEGER NOT NULL,
    player_name TEXT DEFAULT 'Anonymous',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_games_created_at ON games(created_at);
  CREATE INDEX IF NOT EXISTS idx_games_player_name ON games(player_name);
  CREATE INDEX IF NOT EXISTS idx_games_winner ON games(winner);
`;

export interface GameRecord {
  id: number;
  winner: 'X' | 'O' | null;
  is_draw: number; // SQLite boolean (0 or 1)
  moves: number;
  duration: number;
  player_name: string;
  created_at: string;
}

export interface GameInsert {
  winner: 'X' | 'O' | null;
  isDraw: boolean;
  moves: number;
  duration: number;
  playerName?: string;
}

export interface LeaderboardEntry {
  playerName: string;
  wins: number;
  losses: number;
  draws: number;
  totalGames: number;
  winRate: number;
}

export interface GameStats {
  totalGames: number;
  xWins: number;
  oWins: number;
  draws: number;
  averageMoves: number;
  averageDuration: number;
}