/**
 * Site Configuration
 * 
 * Central configuration for site-wide settings including
 * branding, metadata, and feature flags.
 */

export const siteConfig = {
    name: "LawSync.io",
    tagline: "AI Legal Intelligence",
    description: "Transform your legal research with intelligent agents that discover, analyze, and deliver precise insights.",

    branding: {
        logo: "⚖️",
        primaryColor: "bronze",
        accentColor: "gold"
    },

    features: {
        enableNotifications: true,
        enableUserAccounts: true,
        enableConversationHistory: true,
        enableStarredConversations: true
    },

    api: {
        provider: "Yutori API",
        version: "v1"
    },

    navigation: [
        { name: "Home", path: "/" },
        { name: "Browsing Agent", path: "/browsing" },
        { name: "Scout Agent", path: "/scout" },
        { name: "Deep Research", path: "/chat" },
        { name: "SQL Intelligence", path: "/sql" }
    ],

    footer: {
        copyright: "© 2026 LawSync.io - AI Legal Intelligence Platform",
        poweredBy: "Powered by Yutori API"
    }
};

export type SiteConfig = typeof siteConfig;
