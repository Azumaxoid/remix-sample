import type { GameCellProps } from '~/types/game';
import './GameCell.css';

export default function GameCell({ value, onClick, disabled }: GameCellProps) {
  return (
    <button
      className={`game-cell ${value ? 'has-value' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={value || 'Empty cell'}
    >
      {value}
    </button>
  );
}