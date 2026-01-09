import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                primary: {
                    DEFAULT: "#0f172a", // Slate 900
                    foreground: "#f8fafc", // Slate 50
                },
                secondary: {
                    DEFAULT: "#f1f5f9", // Slate 100
                    foreground: "#0f172a",
                },
                accent: {
                    DEFAULT: "#3b82f6", // Blue 500
                    foreground: "#ffffff",
                },
                muted: {
                    DEFAULT: "#64748b", // Slate 500
                    foreground: "#f8fafc",
                },
                border: "#e2e8f0",
            },
        },
    },
    plugins: [],
};
export default config;
