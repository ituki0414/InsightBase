/**
 * Design Tokens - TypeScript Theme
 * Auto-generated from tokens.json
 * DO NOT EDIT MANUALLY
 */

export const tokens = {
  color: {
    brand: {
      primary: '#6366f1',
      secondary: '#8b5cf6',
    },
    semantic: {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6',
    },
    neutral: {
      "50": "#fafafa",
      "100": "#f4f4f5",
      "200": "#e4e4e7",
      "300": "#d4d4d8",
      "400": "#a1a1aa",
      "500": "#71717a",
      "600": "#52525b",
      "700": "#3f3f46",
      "800": "#27272a",
      "900": "#18181b"
},
  },
  spacing: {
    "xs": "4px",
    "sm": "8px",
    "md": "16px",
    "lg": "24px",
    "xl": "32px",
    "2xl": "48px",
    "3xl": "64px"
},
  typography: {
    fontFamily: {
      sans: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      mono: 'JetBrains Mono, monospace',
    },
    fontSize: {
      "xs": "12px",
      "sm": "14px",
      "base": "16px",
      "lg": "18px",
      "xl": "20px",
      "2xl": "24px",
      "3xl": "30px",
      "4xl": "36px"
},
    fontWeight: {
      "normal": "400",
      "medium": "500",
      "semibold": "600",
      "bold": "700"
},
    lineHeight: {
      "tight": "1.25",
      "normal": "1.5",
      "relaxed": "1.75"
},
  },
  borderRadius: {
    "none": "0",
    "sm": "4px",
    "md": "8px",
    "lg": "12px",
    "xl": "16px",
    "full": "9999px"
},
  shadow: {
    "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
    "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)",
    "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)"
},
  animation: {
    duration: {
      "fast": "150ms",
      "normal": "300ms",
      "slow": "500ms"
},
    easing: {
      "ease": "ease",
      "easeIn": "cubic-bezier(0.4, 0, 1, 1)",
      "easeOut": "cubic-bezier(0, 0, 0.2, 1)",
      "easeInOut": "cubic-bezier(0.4, 0, 0.2, 1)"
},
  },
} as const;

export const lightTheme = {
  "name": "Light Theme",
  "description": "Light mode color overrides",
  "color": {
    "background": {
      "primary": {
        "value": "#ffffff",
        "type": "color",
        "description": "Primary background color"
      },
      "secondary": {
        "value": "#f4f4f5",
        "type": "color",
        "description": "Secondary background color"
      }
    },
    "text": {
      "primary": {
        "value": "#18181b",
        "type": "color",
        "description": "Primary text color"
      },
      "secondary": {
        "value": "#71717a",
        "type": "color",
        "description": "Secondary text color"
      },
      "tertiary": {
        "value": "#a1a1aa",
        "type": "color",
        "description": "Tertiary text color"
      }
    },
    "border": {
      "default": {
        "value": "#e4e4e7",
        "type": "color"
      },
      "focus": {
        "value": "#6366f1",
        "type": "color"
      }
    }
  }
};

export const darkTheme = {
  "name": "Dark Theme",
  "description": "Dark mode color overrides",
  "color": {
    "background": {
      "primary": {
        "value": "#18181b",
        "type": "color",
        "description": "Primary background color"
      },
      "secondary": {
        "value": "#27272a",
        "type": "color",
        "description": "Secondary background color"
      }
    },
    "text": {
      "primary": {
        "value": "#fafafa",
        "type": "color",
        "description": "Primary text color"
      },
      "secondary": {
        "value": "#a1a1aa",
        "type": "color",
        "description": "Secondary text color"
      },
      "tertiary": {
        "value": "#71717a",
        "type": "color",
        "description": "Tertiary text color"
      }
    },
    "border": {
      "default": {
        "value": "#3f3f46",
        "type": "color"
      },
      "focus": {
        "value": "#818cf8",
        "type": "color"
      }
    }
  }
};

export type Theme = typeof tokens;
