import Database from 'better-sqlite3';
import { SCHEMA, type GameRecord, type GameInsert, type LeaderboardEntry, type GameStats } from './schema';

let db: Database.Database | null = null;

// データベース接続を取得（シングルトンパターン）
export function getDB(): Database.Database {
  if (!db) {
    // サーバーサイドでのみ実行
    if (typeof window !== 'undefined') {
      throw new Error('Database can only be accessed on the server');
    }

    db = new Database('game.db');
    db.pragma('journal_mode = WAL'); // パフォーマンス向上

    // スキーマを初期化
    db.exec(SCHEMA);

    console.log('SQLite database initialized');
  }

  return db;
}

// ゲーム結果を保存
export function saveGame(game: GameInsert): GameRecord {
  const db = getDB();

  const stmt = db.prepare(`
    INSERT INTO games (winner, is_draw, moves, duration, player_name)
    VALUES (?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    game.winner,
    game.isDraw ? 1 : 0,
    game.moves,
    game.duration,
    game.playerName || 'Anonymous'
  );

  // 挿入されたレコードを取得
  const selectStmt = db.prepare('SELECT * FROM games WHERE id = ?');
  return selectStmt.get(result.lastInsertRowid) as GameRecord;
}

// 全ゲーム履歴を取得
export function getAllGames(limit = 100): GameRecord[] {
  const db = getDB();
  const stmt = db.prepare(`
    SELECT * FROM games
    ORDER BY created_at DESC
    LIMIT ?
  `);
  return stmt.all(limit) as GameRecord[];
}

// 特定プレイヤーのゲーム履歴を取得
export function getPlayerGames(playerName: string, limit = 50): GameRecord[] {
  const db = getDB();
  const stmt = db.prepare(`
    SELECT * FROM games
    WHERE player_name = ?
    ORDER BY created_at DESC
    LIMIT ?
  `);
  return stmt.all(playerName, limit) as GameRecord[];
}

// リーダーボードを取得
export function getLeaderboard(limit = 10): LeaderboardEntry[] {
  const db = getDB();
  const stmt = db.prepare(`
    SELECT
      player_name as playerName,
      SUM(CASE WHEN winner = 'X' THEN 1 ELSE 0 END) as wins,
      SUM(CASE WHEN winner = 'O' THEN 1 ELSE 0 END) as losses,
      SUM(CASE WHEN is_draw = 1 THEN 1 ELSE 0 END) as draws,
      COUNT(*) as totalGames,
      ROUND(CAST(SUM(CASE WHEN winner = 'X' THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100, 2) as winRate
    FROM games
    GROUP BY player_name
    ORDER BY winRate DESC, totalGames DESC
    LIMIT ?
  `);
  return stmt.all(limit) as LeaderboardEntry[];
}

// 統計情報を取得
export function getStats(): GameStats {
  const db = getDB();
  const stmt = db.prepare(`
    SELECT
      COUNT(*) as totalGames,
      SUM(CASE WHEN winner = 'X' THEN 1 ELSE 0 END) as xWins,
      SUM(CASE WHEN winner = 'O' THEN 1 ELSE 0 END) as oWins,
      SUM(CASE WHEN is_draw = 1 THEN 1 ELSE 0 END) as draws,
      AVG(moves) as averageMoves,
      AVG(duration) as averageDuration
    FROM games
  `);
  return stmt.get() as GameStats;
}

// データベースを閉じる（アプリ終了時）
export function closeDB() {
  if (db) {
    db.close();
    db = null;
  }
}