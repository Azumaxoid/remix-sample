import { BrowserAgent } from '@newrelic/browser-agent/loaders/browser-agent';

// New Relic設定オプション
const options: any = {
  init: {
    distributed_tracing: { enabled: true },
    privacy: { cookies_enabled: true },
    ajax: { deny_list: [] },
  },
  info: {
    beacon: 'bam.nr-data.net',
    errorBeacon: 'bam.nr-data.net',
    licenseKey: import.meta.env.VITE_NEW_RELIC_LICENSE_KEY,
    applicationID: import.meta.env.VITE_NEW_RELIC_APPLICATION_ID,
    sa: 1,
  },
  loader_config: {
    accountID: import.meta.env.VITE_NEW_RELIC_ACCOUNT_ID,
    trustKey: import.meta.env.VITE_NEW_RELIC_TRUST_KEY,
    agentID: import.meta.env.VITE_NEW_RELIC_AGENT_ID,
    licenseKey: import.meta.env.VITE_NEW_RELIC_LICENSE_KEY,
    applicationID: import.meta.env.VITE_NEW_RELIC_APPLICATION_ID,
  },
};

let browserAgent: BrowserAgent | null = null;

/**
 * New Relic Browser Agentを初期化
 */
export function initNewRelic() {
  // 開発環境または環境変数が設定されていない場合はスキップ
  if (
    import.meta.env.DEV ||
    !import.meta.env.VITE_NEW_RELIC_LICENSE_KEY ||
    !import.meta.env.VITE_NEW_RELIC_APPLICATION_ID
  ) {
    console.log('New Relic: 開発環境または設定なしのためスキップ');
    return null;
  }

  try {
    browserAgent = new BrowserAgent(options);
    console.log('New Relic Browser Agent initialized');
    return browserAgent;
  } catch (error) {
    console.error('Failed to initialize New Relic:', error);
    return null;
  }
}

/**
 * カスタムイベントを送信
 */
export function logCustomEvent(
  eventName: string,
  attributes?: Record<string, string | number | boolean>
) {
  if (browserAgent) {
    try {
      (window as any).newrelic?.addPageAction(eventName, attributes);
    } catch (error) {
      console.error('Failed to log custom event:', error);
    }
  }
}

/**
 * カスタムエラーを送信
 */
export function logError(error: Error, customAttributes?: Record<string, any>) {
  if (browserAgent) {
    try {
      (window as any).newrelic?.noticeError(error, customAttributes);
    } catch (err) {
      console.error('Failed to log error:', err);
    }
  }
}

export { browserAgent };