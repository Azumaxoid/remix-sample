import { startTransition, StrictMode, useEffect } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

// New Relic Browser Agentを初期化（クライアントサイドのみ）
if (typeof window !== 'undefined' && import.meta.env.PROD) {
  import('./utils/newrelic').then(({ initNewRelic }) => {
    initNewRelic();
  }).catch(err => {
    console.error('Failed to initialize New Relic:', err);
  });
}

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter />
    </StrictMode>
  );
});