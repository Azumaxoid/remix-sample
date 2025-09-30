import type { GameStatusProps } from '~/types/game';
import './GameStatus.css';

export default function GameStatus({
  currentPlayer,
  winner,
  isDraw,
  isGameOver,
}: GameStatusProps) {
  if (winner) {
    return <div className="game-status winner">🎉 プレイヤー {winner} の勝利!</div>;
  }

  if (isDraw) {
    return <div className="game-status draw">引き分けです!</div>;
  }

  if (isGameOver) {
    return <div className="game-status">ゲーム終了</div>;
  }

  return (
    <div className="game-status current">
      現在のプレイヤー: <span className="player">{currentPlayer}</span>
    </div>
  );
}