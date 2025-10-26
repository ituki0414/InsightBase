---
description: Compare two versions of a design iteration side-by-side
---

# Compare Design Versions

Compare two versions of a design iteration to see what changed.

**Usage:** `/ui/compare-versions [iteration-id] [version-a] [version-b]`

**Example:**
```bash
/ui/compare-versions ui-2 1.0.0 1.2.0
```

---

## Your Task:

1. **Read both versions:**
   - Version A: `.versions/{{iteration-id}}/v{{version-a}}.html`
   - Version B: `.versions/{{iteration-id}}/v{{version-b}}.html`

2. **Analyze differences:**
   - HTML structure changes
   - CSS changes (colors, spacing, etc.)
   - JavaScript changes
   - Content changes

3. **Create comparison report:**

   ```markdown
   # Version Comparison: ui-2

   ## v1.0.0 (2025-01-20) → v1.2.0 (2025-01-22)

   ### Summary
   - Lines added: 145
   - Lines removed: 32
   - Files changed: 1

   ### Major Changes

   #### 1. Dark Mode Support
   - Added `[data-theme="dark"]` styles
   - New color variables for dark palette
   - Theme toggle button added

   #### 2. Animations
   - Added CSS animations for button hover
   - Smooth transitions (300ms) on state changes
   - Loading spinner component

   #### 3. Layout Improvements
   - Changed from flexbox to CSS Grid
   - Mobile breakpoint: 768px → 640px
   - Increased spacing: 16px → 24px

   ### Color Changes
   | Element | v1.0.0 | v1.2.0 |
   |---------|--------|--------|
   | Primary | #6366f1 | #6366f1 (no change) |
   | Background | #ffffff | #ffffff / #1a1a1a (dark) |
   | Text | #000000 | #1f2937 / #f3f4f6 (dark) |

   ### Detailed Diff
   ```diff
   + <button class="theme-toggle">🌙</button>
   - <div class="container">
   + <div class="container grid">
   ```
   ```

4. **Create visual comparison:**
   - Generate side-by-side HTML file
   - Save to: `ui-iterations/.comparisons/{{iteration-id}}_v{{version-a}}_vs_v{{version-b}}.html`
   - Include:
     - Split screen view
     - Highlighted changes
     - Toggle between versions

5. **Provide actions:**
   ```
   Actions:
   - View comparison: open ui-iterations/.comparisons/ui-2_v1.0.0_vs_v1.2.0.html
   - Restore to v1.0.0: /ui/restore-version ui-2 1.0.0
   - Restore to v1.2.0: /ui/restore-version ui-2 1.2.0
   - Export diff: Save comparison as PDF
   ```

---

## Comparison Modes:

1. **Side-by-side:** Both versions displayed simultaneously
2. **Overlay:** Versions overlaid with differences highlighted
3. **Text diff:** Traditional git-style diff
4. **Visual diff:** Screenshot comparison with pixel differences

---

## Example Output:

```
📊 Comparison: ui-2 v1.0.0 vs v1.2.0

Key Differences:
✅ Added: Dark mode (145 lines)
✅ Added: Animations (32 lines)
🔄 Changed: Layout system (Flexbox → Grid)
🔄 Changed: Color palette (8 colors updated)
❌ Removed: Legacy IE11 support (25 lines)

Visual Changes:
🎨 Color scheme: Lighter → More contrast
📐 Spacing: Tighter → More spacious
🎭 Animations: None → Subtle transitions

View detailed comparison:
open ui-iterations/.comparisons/ui-2_v1.0.0_vs_v1.2.0.html
```
