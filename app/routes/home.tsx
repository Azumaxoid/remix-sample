import { useState, useEffect, useRef } from 'react';
import type { Route } from "./+types/home";
import type { GameState } from '~/types/game';
import {
  createInitialBoard,
  checkWinner,
  checkDraw,
  isValidMove,
} from '~/utils/gameLogic';
import GameBoard from '~/components/GameBoard';
import GameStatus from '~/components/GameStatus';
import stylesheet from '~/styles/game.css?url';

// クライアントサイドでのみNew Relicを使用
const logCustomEvent = (name: string, attrs?: any) => {
  if (typeof window !== 'undefined') {
    try {
      (window as any).newrelic?.addPageAction(name, attrs);
    } catch (e) {
      console.error('Failed to log event:', e);
    }
  }
};

const logError = (error: Error, attrs?: any) => {
  if (typeof window !== 'undefined') {
    try {
      (window as any).newrelic?.noticeError(error, attrs);
    } catch (e) {
      console.error('Failed to log error:', e);
    }
  }
};

export const links = () => [
  { rel: 'stylesheet', href: stylesheet },
];

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tic-Tac-Toe Game" },
    { name: "description", content: "Play Tic-Tac-Toe with SSR support" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  // サーバーサイドで初期データを準備
  return {
    timestamp: new Date().toISOString(),
  };
}

const STORAGE_KEY = 'tic-tac-toe-game-state';

function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentPlayer: 'X',
    winner: null,
    isDraw: false,
    isGameOver: false,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const [gameState, setGameState] = useState<GameState>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : createInitialGameState();
      } catch {
        return createInitialGameState();
      }
    }
    return createInitialGameState();
  });

  const gameStartTime = useRef<number>(Date.now());
  const moveCount = useRef<number>(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      } catch (error) {
        console.error('ゲーム状態の保存に失敗しました:', error);
      }
    }
  }, [gameState]);

  const handleCellClick = async (index: number) => {
    if (gameState.isGameOver || !isValidMove(gameState.board, index)) {
      return;
    }

    try {
      const newBoard = [...gameState.board];
      newBoard[index] = gameState.currentPlayer;
      moveCount.current++;

      const winner = checkWinner(newBoard);
      const isDraw = checkDraw(newBoard);
      const isGameOver = winner !== null || isDraw;

      logCustomEvent('CellClicked', {
        cellIndex: index,
        player: gameState.currentPlayer,
        isWinningMove: winner !== null,
      });

      setGameState({
        board: newBoard,
        currentPlayer: gameState.currentPlayer === 'X' ? 'O' : 'X',
        winner,
        isDraw,
        isGameOver,
      });

      if (isGameOver) {
        const duration = Date.now() - gameStartTime.current;

        if (winner) {
          logCustomEvent('GameWon', { winner });
        } else if (isDraw) {
          logCustomEvent('GameDraw', {});
        }

        // ゲーム結果をログに記録
        console.log('Game finished:', {
          winner,
          isDraw,
          moves: moveCount.current,
          duration,
        });
      }
    } catch (error) {
      logError(
        error instanceof Error ? error : new Error('Cell click error'),
        { cellIndex: index }
      );
    }
  };

  const handleReset = () => {
    logCustomEvent('GameReset', {});
    setGameState(createInitialGameState());
    gameStartTime.current = Date.now();
    moveCount.current = 0;
  };

  return (
    <div className="app">
      <h1>Tic-Tac-Toe</h1>
      <GameStatus
        currentPlayer={gameState.currentPlayer}
        winner={gameState.winner}
        isDraw={gameState.isDraw}
        isGameOver={gameState.isGameOver}
      />
      <GameBoard gameState={gameState} onCellClick={handleCellClick} />
      {gameState.isGameOver && (
        <button className="reset-button" onClick={handleReset}>
          新しいゲーム
        </button>
      )}
      <p className="server-time">Server rendered at: {loaderData.timestamp}</p>
    </div>
  );
}