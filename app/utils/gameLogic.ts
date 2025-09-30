import type { Board, Player } from '~/types/game';

const WINNING_COMBINATIONS = [
  [0, 1, 2], // 上段横
  [3, 4, 5], // 中段横
  [6, 7, 8], // 下段横
  [0, 3, 6], // 左列縦
  [1, 4, 7], // 中列縦
  [2, 5, 8], // 右列縦
  [0, 4, 8], // 左上から右下斜め
  [2, 4, 6], // 右上から左下斜め
];

/**
 * 勝者を判定する
 */
export function checkWinner(board: Board): Player | null {
  for (const combination of WINNING_COMBINATIONS) {
    const [a, b, c] = combination;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a] as Player;
    }
  }
  return null;
}

/**
 * 引き分けを判定する
 */
export function checkDraw(board: Board): boolean {
  return board.every((cell) => cell !== null) && checkWinner(board) === null;
}

/**
 * 指定されたセルが有効な手かどうかを判定する
 */
export function isValidMove(board: Board, index: number): boolean {
  return index >= 0 && index < 9 && board[index] === null;
}

/**
 * 初期ボードを作成する
 */
export function createInitialBoard(): Board {
  return Array(9).fill(null);
}