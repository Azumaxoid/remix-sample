import { Link } from 'react-router';
import type { Route } from "./+types/games";
import { getAllGames } from '~/db/db.server';

export async function loader({ request }: Route.LoaderArgs) {

  const games = getAllGames(100);

  return { games };
}

export default function Games({ loaderData }: Route.ComponentProps) {
  const { games } = loaderData;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>ゲーム履歴</h1>
        <Link to="/" style={{ textDecoration: 'none', color: '#646cff', fontWeight: '500' }}>
          ゲームに戻る
        </Link>
      </div>

      {games.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#888' }}>まだゲーム履歴がありません</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd', textAlign: 'left' }}>
                <th style={{ padding: '1rem' }}>ID</th>
                <th style={{ padding: '1rem' }}>プレイヤー</th>
                <th style={{ padding: '1rem' }}>結果</th>
                <th style={{ padding: '1rem' }}>手数</th>
                <th style={{ padding: '1rem' }}>時間</th>
                <th style={{ padding: '1rem' }}>日時</th>
              </tr>
            </thead>
            <tbody>
              {games.map((game) => (
                <tr key={game.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '1rem' }}>#{game.id}</td>
                  <td style={{ padding: '1rem' }}>{game.playerName}</td>
                  <td style={{ padding: '1rem' }}>
                    {game.isDraw ? (
                      <span style={{ color: '#888' }}>引き分け</span>
                    ) : (
                      <span style={{ color: game.winner === 'X' ? '#646cff' : '#ff6464', fontWeight: 'bold' }}>
                        {game.winner} の勝ち
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '1rem' }}>{game.moves}手</td>
                  <td style={{ padding: '1rem' }}>{(game.duration / 1000).toFixed(1)}秒</td>
                  <td style={{ padding: '1rem' }}>
                    {new Date(game.createdAt).toLocaleString('ja-JP')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}