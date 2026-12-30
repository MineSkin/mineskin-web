// https://nuxt.com/docs/api/configuration/nuxt-config
import { cookieConsentHead } from './util/cookieConsent';

const CACHE_VARIES = ['host', 'accept-encoding', 'user-agent', 'sec-ch-viewport-height', 'sec-ch-viewport-width'];

export default defineNuxtConfig({
    compatibilityDate: '2024-04-03',
    devtools: {enabled: true},
    sourcemap: {
        server: true,
        client: true
    },
    app: {
        head: {
            link: [
                {
                    rel: 'preconnect',
                    href: 'https://cdn.jsdelivr.net/'
                },
                {
                    rel: 'dns-prefetch',
                    href: 'https://imagedelivery.net/'
                },
                {
                    rel: 'dns-prefetch',
                    href: 'https://api.mineskin.org/'
                }
            ],
            // cookie consent library + init, before any Google tag
            script: cookieConsentHead.script,
            style: cookieConsentHead.style
        }
    },
    ssr: process.env.NODE_ENV !== 'development',
    routeRules: {
        '/my-skins': {ssr: false},
        '/gallery': {redirect: {to: '/skins', statusCode: 301}},
        '/bulk': {redirect: {to: '/', statusCode: 301}},
        '/stats': {redirect: {to: '/', statusCode: 301}},

        '/': {
            isr: 60 * 2,
            cache: {
                maxAge: 60 * 60 * 24,
                varies: CACHE_VARIES
            }
        },
        '/skins': {
            isr: 60 * 2,
            cache: {
                maxAge: 60 * 60,
                varies: CACHE_VARIES
            }
        },
        '/skins/**': {
            isr: 60 * 60,
            cache: {
                // skins can be deleted or made private, so don't serve old pages
                maxAge: 60 * 60,
                swr: false,
                varies: CACHE_VARIES
            }
        },
        // galleries; other options come from /skins/**
        '/skins/popular': {cache: {maxAge: 60 * 60 * 24}},
        '/skins/random': {cache: {maxAge: 60 * 60 * 24}},
    },
    modules: [
        'vuetify-nuxt-module',
        '@nuxtjs/i18n',
        '@pinia/nuxt',
        'pinia-plugin-persistedstate/nuxt',
    ],
    plugins: [
        '@/plugins/sentry',
        '@/plugins/logger',
        '@/plugins/notifier',
        '@/plugins/mineskin',
        '@/plugins/account',
        '@/plugins/flagsmith',
        '@/plugins/gtag',
    ],
    vuetify: {
        moduleOptions: {
            ssrClientHints: {
                reloadOnFirstRequest: false,
                viewportSize: true
            }
        },
        vuetifyOptions: {
            labComponents: 'VSnackbarQueue',
            theme: {
                defaultTheme: 'mineskin',
                themes: {
                    mineskin: {
                        dark: true,
                        colors: {
                            mskindigo: '#3f51b5ff',
                            primary: '#4EA5D9',
                            secondary: '#44CFCB',
                            accent: '#65B891',
                            brown: '#562C2C',
                            mskred: '#F2542D'
                        }
                    }
                }
            },
        }

    },

    vite: {
        build: {
            // Inlined fonts are downloaded with the CSS even when the page has no characters in their unicode-range.
            assetsInlineLimit: (file) => /\.woff2?$/.test(file) ? false : undefined
        }
    },

    i18n: {
        strategy: 'prefix_and_default',
        baseUrl: 'https://mineskin.org',
        defaultLocale: 'en',
        lazy: true,
        locales: [
            {code: 'en', language: 'en-US', name: 'English', file: 'en.json'},
            {code: 'de', language: 'de-DE', name: 'German', file: 'de.json'},
            {code: 'es', language: 'es-ES', name: 'Spanish', file: 'es.json'},
            {code: 'fr', language: 'fr-FR', name: 'French', file: 'fr.json'},
            {code: 'ru', language: 'ru-RU', name: 'Russian', file: 'ru.json'},
            {code: 'pl', language: 'pl-PL', name: 'Polish', file: 'pl.json'},
            {code: 'hi', language: 'hi-HI', name: 'Hindi', file: 'hi.json'},
            {code: 'pt', language: 'pt-PT', name: 'Portuguese', file: 'pt.json'},
            {code: 'id', language: 'id-ID', name: 'Indonesian', file: 'id.json'},
        ],
        vueI18n: './nuxt-i18n.ts'
    },
    piniaPluginPersistedstate: {
        storage: 'localStorage',
        debug: true,
    },

    runtimeConfig: {
        public: {
            isDev: process.env.NODE_ENV === 'development',
            hosts: {
                mineskin: process.env.MINESKIN_HOST,
                account: process.env.ACCOUNT_HOST,
            },
            flagsmithEnvironment: process.env.FLAGSMITH_ENVIRONMENT,
            cfPagesCommitSha: process.env.CF_PAGES_COMMIT_SHA,
            cfPagesBranch: process.env.CF_PAGES_BRANCH,
            cfPagesUrl: process.env.CF_PAGES_URL,
            sentryDsn: process.env.SENTRY_DSN,
            google: {
                adsense: process.env.GOOGLE_ADSENSE
            },
            turnstileSiteKey: process.env.TURNSTILE_SITE_KEY,
            // tellbox feedback server; NUXT_PUBLIC_FEEDBACK_ENDPOINT and NUXT_PUBLIC_FEEDBACK_SITE override it.
            feedback: {
                endpoint: 'https://feedback.inventivetalent.org',
                site: 'mineskin'
            }
        }
    },
})