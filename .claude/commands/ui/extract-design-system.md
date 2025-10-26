---
description: Extract design system from a UI mockup or screenshot
---

# Extract Design System

Analyze the provided UI design/screenshot and extract a comprehensive design system.

**Your task:**

1. **Analyze the image** provided in {{arguments}} (image URL or path)

2. **Extract the following design elements:**
   - **Color Palette**: Primary, secondary, accent, neutral colors (with hex codes)
   - **Typography**: Font families, sizes, weights, line heights
   - **Spacing**: Margin and padding patterns (identify the spacing scale)
   - **Border Radius**: Rounded corner styles
   - **Shadows**: Box shadow styles used
   - **Layout**: Grid structure, container widths, breakpoints
   - **Components**: Button styles, input fields, cards, etc.
   - **Animations**: Any visible transitions or animations

3. **Generate a structured design system JSON** with the following format:

```json
{
  "name": "Extracted Design System",
  "colors": {
    "primary": "#hex",
    "secondary": "#hex",
    "accent": "#hex",
    "neutral": {
      "50": "#hex",
      "100": "#hex",
      "200": "#hex",
      "300": "#hex",
      "400": "#hex",
      "500": "#hex",
      "600": "#hex",
      "700": "#hex",
      "800": "#hex",
      "900": "#hex"
    },
    "semantic": {
      "success": "#hex",
      "warning": "#hex",
      "error": "#hex",
      "info": "#hex"
    }
  },
  "typography": {
    "fontFamily": {
      "sans": "font-name",
      "mono": "font-name"
    },
    "fontSize": {
      "xs": "size",
      "sm": "size",
      "base": "size",
      "lg": "size",
      "xl": "size",
      "2xl": "size",
      "3xl": "size",
      "4xl": "size"
    },
    "fontWeight": {
      "normal": 400,
      "medium": 500,
      "semibold": 600,
      "bold": 700
    },
    "lineHeight": {
      "tight": 1.2,
      "normal": 1.5,
      "relaxed": 1.75
    }
  },
  "spacing": {
    "scale": [0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128]
  },
  "borderRadius": {
    "none": "0",
    "sm": "value",
    "md": "value",
    "lg": "value",
    "xl": "value",
    "full": "9999px"
  },
  "shadows": {
    "sm": "shadow-value",
    "md": "shadow-value",
    "lg": "shadow-value",
    "xl": "shadow-value"
  },
  "breakpoints": {
    "sm": "640px",
    "md": "768px",
    "lg": "1024px",
    "xl": "1280px",
    "2xl": "1536px"
  }
}
```

4. **Save the design system** to `/prd/design-system.json`

5. **Create a summary document** at `/prd/design-notes.md` with:
   - Key design patterns identified
   - UI/UX principles observed
   - Component recommendations
   - Accessibility considerations

**Important:**
- Be thorough in color extraction - identify all shades and tints
- Note any gradients or special effects
- Document animation timing and easing if visible
- Consider both light and dark mode if present
