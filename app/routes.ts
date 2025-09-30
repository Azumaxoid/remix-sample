import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("api/games", "routes/api.games.ts"),
  route("games", "routes/games.tsx"),
] satisfies RouteConfig;