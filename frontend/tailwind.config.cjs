module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#00f0ff", // Bright Cyan Glow
          light: "#70ffff", 
          dark: "#00b8cc", 
        },
        secondary: {
          DEFAULT: "#6b7280", // Slate 500
          light: "#9ca3af",
          dark: "#4b5563", 
        },
        accent: {
          success: "#10b981", 
          emergency: "#f43f5e", 
          warning: "#f59e0b", 
        },
        background: {
          top: "#2a2d43", // Dark moody slate
          bottom: "#d9e2f1", // Foggy light lavender/blue
          cardDark: "rgba(42, 45, 67, 0.6)",
          cardLight: "rgba(245, 247, 255, 0.95)",
        },
        surface: {
          DEFAULT: "rgba(255, 255, 255, 0.1)",
          hover: "rgba(255, 255, 255, 0.15)",
          border: "rgba(255, 255, 255, 0.15)",
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        'glow-primary': "0 0 25px rgba(0, 240, 255, 0.6)",
        'neumorphic-dark': "5px 5px 15px rgba(20, 22, 35, 0.5), -5px -5px 15px rgba(60, 65, 95, 0.2)",
        'neumorphic-light': "5px 5px 15px rgba(180, 190, 220, 0.5), -5px -5px 15px rgba(255, 255, 255, 0.8)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.2)",
      },
      backgroundImage: {
        'gradient-main': 'linear-gradient(180deg, #2a2d43 0%, #3e4462 40%, #d9e2f1 100%)',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-glow': 'pulseGlow 3s infinite alternate',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%': { boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)' },
          '100%': { boxShadow: '0 0 35px rgba(0, 240, 255, 0.7)' },
        }
      }
    },
  },
  darkMode: "class",
  plugins: [],
};
