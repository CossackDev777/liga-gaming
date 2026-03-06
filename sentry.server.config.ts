// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';

Sentry.init({
    dsn: 'https://e428a0626c46f797048299c85666a141@o4510429509582848.ingest.us.sentry.io/4510673871634432',

    // Environment configuration
    environment: process.env.NODE_ENV || 'development',

    // Release tracking - helps identify which version has issues
    release: process.env.NEXT_PUBLIC_SENTRY_RELEASE || 'liga-admin-panel@dev',

    // Performance Monitoring - traces sample rate
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

    // Profiling - captures performance profiles
    profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

    // Session Replay - for server-side rendering
    replaysSessionSampleRate: 0.1, // 10% of sessions
    replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors

    // Enable comprehensive logging
    enableLogs: true,

    // Debug mode - set to true for detailed console logs during development
    debug: process.env.NODE_ENV === 'development',

    // Enable sending user PII (Personally Identifiable Information)
    sendDefaultPii: true,

    // Breadcrumbs - track user actions leading to errors
    maxBreadcrumbs: 100,

    // Attach stack traces to all messages
    attachStacktrace: true,

    // Integrations for enhanced tracking
    integrations: [
        // Additional context
        Sentry.extraErrorDataIntegration({
            depth: 10, // Capture nested error data
        }),
    ],

    // Before sending events - filter or modify
    beforeSend(event, hint) {
        // Filter out specific errors if needed
        if (event.exception) {
            const error = hint.originalException;

            // Example: Don't send network errors in development
            if (process.env.NODE_ENV === 'development' && error instanceof Error) {
                if (error.message.includes('ECONNREFUSED')) {
                    return null;
                }
            }
        }

        return event;
    },

    // Before sending breadcrumbs - filter or modify
    beforeBreadcrumb(breadcrumb, hint) {
        // Filter sensitive data from breadcrumbs
        if (breadcrumb.category === 'console') {
            // Don't send console.log breadcrumbs in production
            if (process.env.NODE_ENV === 'production') {
                return null;
            }
        }

        return breadcrumb;
    },

    // Ignore specific errors
    ignoreErrors: [
        // Browser extensions
        'top.GLOBALS',
        // Random plugins/extensions
        'originalCreateNotification',
        'canvas.contentDocument',
        'MyApp_RemoveAllHighlights',
        // Network errors that are expected
        'NetworkError',
        'Non-Error promise rejection captured',
    ],

    // Deny URLs - don't track errors from these sources
    denyUrls: [
        // Browser extensions
        /extensions\//i,
        /^chrome:\/\//i,
        /^chrome-extension:\/\//i,
    ],
});
