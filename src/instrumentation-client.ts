// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';

Sentry.init({
    dsn: 'https://e428a0626c46f797048299c85666a141@o4510429509582848.ingest.us.sentry.io/4510673871634432',

    // Environment configuration
    environment: process.env.NODE_ENV || 'development',

    // Release tracking
    release: process.env.NEXT_PUBLIC_SENTRY_RELEASE || 'liga-admin-panel@dev',

    // Performance Monitoring
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

    // Browser Profiling - captures performance profiles
    profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

    // Session Replay - records user sessions
    replaysSessionSampleRate: 0.1, // 10% of normal sessions
    replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors

    // Enable comprehensive logging
    enableLogs: true,

    // Debug mode - detailed console output in development
    debug: process.env.NODE_ENV === 'development',

    // Enable sending user PII
    sendDefaultPii: true,

    // Breadcrumbs - track user actions
    maxBreadcrumbs: 100,

    // Attach stack traces to all messages
    attachStacktrace: true,

    // Integrations for browser tracking
    integrations: [
        // Session Replay
        Sentry.replayIntegration({
            maskAllText: false, // Don't mask text (adjust for privacy)
            blockAllMedia: false, // Don't block media
            maskAllInputs: true, // Mask input fields for security
        }),

        // Browser Profiling
        Sentry.browserProfilingIntegration(),

        // Browser tracing for performance
        Sentry.browserTracingIntegration({
            enableInp: true, // Track Interaction to Next Paint
        }),

        // Additional error context
        Sentry.extraErrorDataIntegration({
            depth: 10,
        }),

        // Context lines around error
        Sentry.contextLinesIntegration(),
    ],

    // Track specific user interactions
    beforeSend(event, hint) {
        // Add custom context
        if (event.user) {
            // You can add custom user properties here
            event.user.ip_address = '{{auto}}'; // Auto-detect IP
        }

        // Filter out specific errors
        if (event.exception) {
            const error = hint.originalException;

            if (error instanceof Error) {
                // Don't send connection errors in development
                if (process.env.NODE_ENV === 'development') {
                    if (
                        error.message.includes('ECONNREFUSED') ||
                        error.message.includes('Failed to fetch')
                    ) {
                        return null;
                    }
                }

                // Filter out ad blocker errors
                if (error.message.includes('adsbygoogle')) {
                    return null;
                }
            }
        }

        return event;
    },

    // Filter breadcrumbs
    beforeBreadcrumb(breadcrumb, hint) {
        // Don't send console breadcrumbs in production
        if (breadcrumb.category === 'console' && process.env.NODE_ENV === 'production') {
            return null;
        }

        // Filter sensitive URLs
        if (breadcrumb.category === 'fetch' || breadcrumb.category === 'xhr') {
            if (
                breadcrumb.data?.url?.includes('password') ||
                breadcrumb.data?.url?.includes('token')
            ) {
                breadcrumb.data.url = '[REDACTED]';
            }
        }

        return breadcrumb;
    },

    // Ignore specific errors
    ignoreErrors: [
        // Browser extensions
        'top.GLOBALS',
        'originalCreateNotification',
        'canvas.contentDocument',
        'MyApp_RemoveAllHighlights',
        // Network errors
        'NetworkError',
        'Non-Error promise rejection captured',
        // ResizeObserver (common benign error)
        'ResizeObserver loop limit exceeded',
        'ResizeObserver loop completed with undelivered notifications',
        // Ad blockers
        'adsbygoogle',
    ],

    // Deny URLs - don't track errors from these sources
    denyUrls: [
        // Browser extensions
        /extensions\//i,
        /^chrome:\/\//i,
        /^chrome-extension:\/\//i,
        /^moz-extension:\/\//i,
        // Ad networks
        /googleads/i,
        /doubleclick/i,
    ],

    // Allow URLs - only track errors from your domain
    allowUrls: [/localhost/i, /ligaplatform\.com/i],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
