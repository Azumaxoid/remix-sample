export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];

export interface GameState {
  board: Board;
  currentPlayer: Player;
  winner: Player | null;
  isDraw: boolean;
  isGameOver: boolean;
}

export interface GameCellProps {
  value: Cell;
  onClick: () => void;
  disabled: boolean;
}

export interface GameBoardProps {
  gameState: GameState;
  onCellClick: (index: number) => void;
}

export interface GameStatusProps {
  currentPlayer: Player;
  winner: Player | null;
  isDraw: boolean;
  isGameOver: boolean;
}