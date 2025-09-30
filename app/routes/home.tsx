import { useState, useEffect, useRef } from 'react';
import { Form, Link, useFetcher } from 'react-router';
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
import { saveGame } from '~/db/db.server';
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

// ゲーム結果を保存するaction
export async function action({ request }: Route.ActionArgs) {

  const formData = await request.formData();
  const winner = formData.get('winner') as 'X' | 'O' | null;
  const isDraw = formData.get('isDraw') === 'true';
  const moves = parseInt(formData.get('moves') as string);
  const duration = parseInt(formData.get('duration') as string);
  const playerName = formData.get('playerName') as string || 'Anonymous';

  const game = saveGame({
    winner,
    isDraw,
    moves,
    duration,
    playerName,
  });

  return Response.json({ success: true, game });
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
  const fetcher = useFetcher();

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

        // ゲーム結果をデータベースに保存
        const formData = new FormData();
        formData.append('winner', winner || '');
        formData.append('isDraw', String(isDraw));
        formData.append('moves', String(moveCount.current));
        formData.append('duration', String(duration));
        formData.append('playerName', 'Anonymous');

        fetcher.submit(formData, { method: 'POST' });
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1>Tic-Tac-Toe</h1>
        <Link to="/games" style={{ textDecoration: 'none', color: '#646cff', fontWeight: '500' }}>
          ゲーム履歴
        </Link>
      </div>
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