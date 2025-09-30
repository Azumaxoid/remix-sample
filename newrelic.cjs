'use strict'

/**
 * New Relic agent configuration.
 */
exports.config = {
  app_name: [process.env.NEW_RELIC_APP_NAME || 'Tic-Tac-Toe SSR'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY || 'your license key',
  logging: {
    level: process.env.NEW_RELIC_LOG_LEVEL || 'info'
  },
  allow_all_headers: true,
  attributes: {
    exclude: [
      'request.headers.cookie',
      'request.headers.authorization',
      'request.headers.proxyAuthorization',
      'request.headers.setCookie*',
      'request.headers.x*',
      'response.headers.cookie',
      'response.headers.authorization',
      'response.headers.proxyAuthorization',
      'response.headers.setCookie*',
      'response.headers.x*'
    ]
  },
  distributed_tracing: {
    enabled: true
  },
  transaction_tracer: {
    enabled: true,
    transaction_threshold: 'apdex_f',
    record_sql: 'obfuscated',
  },
  transaction_naming: {
    enabled: true,
  },
  error_collector: {
    enabled: true,
    ignore_status_codes: [404]
  },
  application_logging: {
    enabled: true,
    forwarding: {
      enabled: true
    },
    metrics: {
      enabled: true
    },
    local_decorating: {
      enabled: true
    }
  },
  rules : {
    name : [
      { pattern: "^/", name: "/" }
    ]
  }
};