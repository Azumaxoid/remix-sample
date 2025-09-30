import type { Route } from "./+types/api.games";
import { getAllGames } from "~/db/db.server";

// GET /api/games - 全ゲーム履歴を取得
export async function loader({ request }: Route.LoaderArgs) {

  const url = new URL(request.url);
  const limit = parseInt(url.searchParams.get('limit') || '100');

  const games = getAllGames(limit);

  return Response.json(games, {
    headers: {
      'Cache-Control': 'no-cache',
    },
  });
}