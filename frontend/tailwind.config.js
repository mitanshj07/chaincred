module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        void: "#0a0a0f",
        ink: "#f6f4eb",
        muted: "#888780",
        line: "rgba(246,244,235,0.12)"
      },
      fontFamily: {
        mono: ["var(--font-space)", "Space Mono", "monospace"],
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        glow: "0 0 40px rgba(55,138,221,0.18)"
      }
    }
  },
  plugins: []
};
