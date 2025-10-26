---
description: Create parallel UI design iterations based on design system
---

# Iterate UI Design

Create **3 parallel UI design variations** based on the design system and user requirements.

**Context:**
- Design System: Read from `/prd/design-system.json`
- User Request: {{arguments}}

**Your task:**

## Step 1: Analyze Design System
Read the design system JSON file from `/prd/design-system.json` to understand:
- Color palette and usage
- Typography scale
- Spacing system
- Component patterns

## Step 2: Set Up Parallel Tasks

Launch **3 concurrent sub-agents**, each working on a different design variation:

### Task 1: Minimalist/Clean Design
**Agent 1 Instructions:**
- Design direction: Clean, minimalist, spacious
- Color usage: Limited palette, mostly neutrals with subtle accent colors
- Typography: Generous spacing, clear hierarchy
- Layout: Lots of whitespace, simple grid
- Components: Minimal borders, subtle shadows
- Output: Create `/ui-iterations/ui-1.html`

### Task 2: Modern/Bold Design
**Agent 2 Instructions:**
- Design direction: Modern, vibrant, engaging
- Color usage: Bold primary colors, gradients allowed
- Typography: Strong contrast, mix of weights
- Layout: Dynamic, asymmetric elements allowed
- Components: Prominent buttons, rich interactions
- Output: Create `/ui-iterations/ui-2.html`

### Task 3: Professional/Corporate Design
**Agent 3 Instructions:**
- Design direction: Professional, trustworthy, polished
- Color usage: Balanced palette, corporate-friendly
- Typography: Traditional hierarchy, readable
- Layout: Structured, predictable grid
- Components: Clear boundaries, traditional patterns
- Output: Create `/ui-iterations/ui-3.html`

## Step 3: HTML File Requirements

Each agent must create a **single, self-contained HTML file** with:

1. **Complete HTML structure:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>UI Variation [1/2/3] - [Design Direction]</title>
  <style>
    /* All CSS inline here */
    /* Use design system values */
    /* Mobile-first responsive */
  </style>
</head>
<body>
  <!-- UI implementation -->
  <script>
    // Vanilla JavaScript for interactions
  </script>
</body>
</html>
```

2. **Design System Integration:**
   - Use exact colors from design-system.json
   - Follow typography scale
   - Apply spacing system consistently
   - Implement border radius and shadow styles

3. **Responsive Design:**
   - Mobile-first approach
   - Breakpoints from design system
   - Test at 320px, 768px, 1024px, 1440px

4. **Interactive Elements:**
   - Hover states for buttons and links
   - Focus states for accessibility
   - Smooth transitions (200-300ms)
   - Loading states where appropriate

5. **Content Structure:**
   - Use the user's requirements from {{arguments}}
   - If building a specific component/page, include realistic placeholder content
   - Ensure semantic HTML

## Step 4: Documentation

Each HTML file should include a comment block at the top:
```html
<!--
  Design Variation: [Minimalist/Modern/Professional]
  Created: [Date]

  Design Principles:
  - [Principle 1]
  - [Principle 2]
  - [Principle 3]

  Key Features:
  - [Feature 1]
  - [Feature 2]
-->
```

## Important Notes:
- Each agent works **independently and in parallel**
- No shared state between agents (avoid merge conflicts)
- Each creates a **separate HTML file** in `/ui-iterations/`
- Files should be immediately viewable in a browser
- Focus on visual design quality and user experience
- Ensure all three variations are distinctly different

## Success Criteria:
✅ 3 different HTML files created
✅ Each uses the design system consistently
✅ Each has a unique design direction
✅ All are responsive and accessible
✅ Code is clean and well-organized
