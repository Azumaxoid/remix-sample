import type { GameBoardProps } from '~/types/game';
import GameCell from './GameCell';
import './GameBoard.css';

export default function GameBoard({ gameState, onCellClick }: GameBoardProps) {
  return (
    <div className="game-board">
      {gameState.board.map((cell, index) => (
        <GameCell
          key={index}
          value={cell}
          onClick={() => onCellClick(index)}
          disabled={gameState.isGameOver || cell !== null}
        />
      ))}
    </div>
  );
}