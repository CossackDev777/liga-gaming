// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
// Note that this config is unrelated to the Vercel Edge Runtime and is also required when running locally.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';

Sentry.init({
    dsn: 'https://e428a0626c46f797048299c85666a141@o4510429509582848.ingest.us.sentry.io/4510673871634432',

    // Environment configuration
    environment: process.env.NODE_ENV || 'development',

    // Release tracking
    release: process.env.NEXT_PUBLIC_SENTRY_RELEASE || 'liga-admin-panel@dev',

    // Performance Monitoring - traces sample rate
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

    // Session Replay
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Enable comprehensive logging
    enableLogs: true,

    // Debug mode
    debug: process.env.NODE_ENV === 'development',

    // Enable sending user PII
    sendDefaultPii: true,

    // Breadcrumbs
    maxBreadcrumbs: 100,

    // Attach stack traces
    attachStacktrace: true,

    // Integrations for edge runtime
    integrations: [
        Sentry.extraErrorDataIntegration({
            depth: 10,
        }),
    ],

    // Filter errors before sending
    beforeSend(event, hint) {
        if (event.exception) {
            const error = hint.originalException;
            if (process.env.NODE_ENV === 'development' && error instanceof Error) {
                if (error.message.includes('ECONNREFUSED')) {
                    return null;
                }
            }
        }
        return event;
    },

    // Filter breadcrumbs
    beforeBreadcrumb(breadcrumb, hint) {
        if (breadcrumb.category === 'console' && process.env.NODE_ENV === 'production') {
            return null;
        }
        return breadcrumb;
    },

    // Ignore specific errors
    ignoreErrors: [
        'top.GLOBALS',
        'originalCreateNotification',
        'canvas.contentDocument',
        'MyApp_RemoveAllHighlights',
        'NetworkError',
        'Non-Error promise rejection captured',
    ],

    // Deny URLs
    denyUrls: [/extensions\//i, /^chrome:\/\//i, /^chrome-extension:\/\//i],
});
