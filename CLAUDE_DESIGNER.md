# 🎨 Claude Designer

**Transform Claude Code into a powerful UI design iteration system with parallel agents.**

Claude Designer is a custom configuration for Claude Code that enables rapid UI prototyping through parallel design iterations. Based on the workflow from [this YouTube video](https://www.youtube.com/watch?v=YJ3Z9XhlF5w), it allows you to:

- 🎯 Extract design systems from UI mockups
- 🚀 Generate multiple UI variations simultaneously
- 🔄 Iterate on production Next.js apps using git worktrees
- ⚡ 10x faster UI iteration workflow

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Available Commands](#available-commands)
3. [Workflows](#workflows)
4. [Architecture](#architecture)
5. [Examples](#examples)
6. [Best Practices](#best-practices)

---

## 🚀 Quick Start

### Prerequisites

- Next.js 14+ project with TailwindCSS
- Claude Code (VS Code extension)
- Git repository initialized

### Setup

The setup is already complete! Your project now includes:

```
.claude/
├── claude.md                          # UI design rules and principles
└── commands/
    ├── ui/
    │   ├── extract-design-system.md   # Extract design from mockups
    │   └── iterate-design.md          # Create parallel UI variations
    └── execute-parallel-agents.md     # Production app iterations

prd/                                   # Design system storage
ui-iterations/                         # HTML prototypes
trees/                                 # Git worktrees for parallel work
```

### Verify Installation

In Claude Code, type `/` and you should see:
- `/ui/extract-design-system`
- `/ui/iterate-design`
- `/execute-parallel-agents`

---

## 📝 Available Commands

### 1. `/ui/extract-design-system`

**Purpose:** Extract a design system from a UI mockup or screenshot.

**Usage:**
```bash
/ui/extract-design-system https://example.com/mockup.png
```

or drag and drop an image:
```bash
/ui/extract-design-system [drag image here]
```

**Output:**
- `/prd/design-system.json` - Structured design tokens
- `/prd/design-notes.md` - Design analysis and recommendations

**What it extracts:**
- Color palette (primary, secondary, neutrals, semantic colors)
- Typography (font families, sizes, weights, line heights)
- Spacing system
- Border radius values
- Box shadows
- Layout structure
- Component patterns

---

### 2. `/ui/iterate-design`

**Purpose:** Create 3 parallel UI design variations as single HTML files.

**Usage:**
```bash
/ui/iterate-design build a modern dashboard for analytics
```

or iterate on a specific version:
```bash
/ui/iterate-design iterate on ui-2.html with dark mode
```

**What happens:**
1. Reads design system from `/prd/design-system.json`
2. Launches 3 parallel agents with different design directions:
   - **Agent 1:** Minimalist/Clean design → `ui-iterations/ui-1.html`
   - **Agent 2:** Modern/Bold design → `ui-iterations/ui-2.html`
   - **Agent 3:** Professional/Corporate → `ui-iterations/ui-3.html`
3. Each agent creates a self-contained HTML file
4. All files are immediately viewable in a browser

**Preview:**
```bash
open ui-iterations/ui-1.html
open ui-iterations/ui-2.html
open ui-iterations/ui-3.html
```

---

### 3. `/execute-parallel-agents`

**Purpose:** Create git worktrees and run parallel agents on your production Next.js app.

**Usage:**
```bash
/execute-parallel-agents try three versions: nerdy style, kid style, gaming style
```

**What happens:**
1. Creates 3 git worktrees:
   ```
   trees/ui-variation-1-nerdy/
   trees/ui-variation-2-kid/
   trees/ui-variation-3-gaming/
   ```
2. Runs `npm install` in each worktree
3. Launches 3 parallel agents to modify the UI independently
4. Each agent commits changes to its own branch

**Preview variations:**
```bash
# Terminal 1
cd trees/ui-variation-1-nerdy && npm run dev -- -p 3001

# Terminal 2
cd trees/ui-variation-2-kid && npm run dev -- -p 3002

# Terminal 3
cd trees/ui-variation-3-gaming && npm run dev -- -p 3003
```

**Merge preferred variation:**
```bash
git merge ui-variation-2-kid
```

**Cleanup:**
```bash
git worktree remove trees/ui-variation-1-nerdy
git worktree remove trees/ui-variation-3-gaming
git branch -D ui-variation-1-nerdy ui-variation-3-gaming
```

---

## 🔄 Workflows

### Workflow 1: From Mockup to HTML Prototype

**Use case:** Quick UI exploration from a design reference

```bash
# Step 1: Extract design system from Dribbble/Behance mockup
/ui/extract-design-system https://dribbble.com/shots/xxxxx/image.png

# Step 2: Create 3 HTML variations
/ui/iterate-design build a landing page for a SaaS product

# Step 3: Preview all variations
open ui-iterations/ui-*.html

# Step 4: Iterate on the best one
/ui/iterate-design iterate on ui-2.html with animations and dark mode

# Step 5: Convert to React components (manual or with Claude)
# Copy preferred HTML and ask Claude to convert to Next.js components
```

**Timeline:** ~5-10 minutes for 3 complete HTML prototypes

---

### Workflow 2: Production Next.js Iteration

**Use case:** Test multiple UI directions on existing app

```bash
# Step 1: Ensure clean working directory
git status

# Step 2: Launch parallel agents
/execute-parallel-agents create 3 versions: minimalist, glassmorphism, neumorphic

# Step 3: Wait for agents to complete (~3-5 minutes each)

# Step 4: Preview each version
cd trees/ui-variation-1-minimalist && npm run dev -- -p 3001
cd trees/ui-variation-2-glassmorphism && npm run dev -- -p 3002
cd trees/ui-variation-3-neumorphic && npm run dev -- -p 3003

# Step 5: Pick winner and merge
git merge ui-variation-2-glassmorphism

# Step 6: Clean up
git worktree remove trees/ui-variation-1-minimalist
git worktree remove trees/ui-variation-3-neumorphic
```

**Timeline:** ~15-30 minutes including setup and review

---

### Workflow 3: Iterative Refinement

**Use case:** Progressive improvement of a single design

```bash
# Round 1: Initial variations
/ui/iterate-design build a pricing page

# Review and pick ui-2.html

# Round 2: Iterate on winner
/ui/iterate-design iterate on ui-2.html with 3 more variations focusing on CTA placement

# Round 3: Final polish
/ui/iterate-design iterate on ui-5.html add micro-interactions and smooth transitions

# Convert final version to React
# Ask Claude to break down the HTML into Next.js components
```

---

## 🏗️ Architecture

### Design System Structure

```json
{
  "name": "Extracted Design System",
  "colors": {
    "primary": "#6366f1",
    "secondary": "#8b5cf6",
    "accent": "#f59e0b",
    "neutral": { "50": "#fafafa", ... "900": "#171717" },
    "semantic": {
      "success": "#10b981",
      "warning": "#f59e0b",
      "error": "#ef4444"
    }
  },
  "typography": {
    "fontFamily": { "sans": "Inter", "mono": "JetBrains Mono" },
    "fontSize": { "xs": "0.75rem", ... },
    "fontWeight": { "normal": 400, "bold": 700 }
  },
  "spacing": { "scale": [0, 4, 8, 16, 24, 32, 48, 64] },
  "borderRadius": { "sm": "0.25rem", "md": "0.5rem", "lg": "1rem" },
  "shadows": { "sm": "0 1px 2px 0 rgb(0 0 0 / 0.05)", ... }
}
```

### Parallel Agent System

```
┌─────────────────────────────────────────────┐
│          Master Agent (Claude)              │
└─────────────────────────────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│  Sub-Agent  │ │  Sub-Agent  │ │  Sub-Agent  │
│      1      │ │      2      │ │      3      │
├─────────────┤ ├─────────────┤ ├─────────────┤
│ Minimalist  │ │   Modern    │ │Professional │
│   Design    │ │   Design    │ │   Design    │
└─────────────┘ └─────────────┘ └─────────────┘
        │           │           │
        ▼           ▼           ▼
   ui-1.html   ui-2.html   ui-3.html
```

### Git Worktree Structure

```
main branch (your working directory)
│
├── trees/
│   ├── ui-variation-1-nerdy/     (branch: ui-variation-1-nerdy)
│   ├── ui-variation-2-kid/       (branch: ui-variation-2-kid)
│   └── ui-variation-3-gaming/    (branch: ui-variation-3-gaming)
│
└── Independent git histories, no conflicts
```

---

## 💡 Examples

### Example 1: Dashboard Design

```bash
# Extract design system from a Dribbble shot
/ui/extract-design-system https://cdn.dribbble.com/users/xxx/screenshots/xxx/dashboard.png

# Create dashboard variations
/ui/iterate-design build an analytics dashboard with charts, metrics cards, and data tables

# Result: 3 different dashboard designs in ui-iterations/
```

### Example 2: Landing Page

```bash
# Start from scratch (uses default design system)
/ui/iterate-design create a SaaS landing page with hero, features, pricing, and CTA sections

# Pick ui-2.html and iterate
/ui/iterate-design iterate on ui-2.html create 3 variations with different hero layouts
```

### Example 3: Component Library

```bash
# Create button variations
/ui/iterate-design design a comprehensive button component with primary, secondary, outline, and ghost variants

# Create input variations
/ui/iterate-design design form inputs with labels, validation states, and helper text
```

### Example 4: Dark Mode Exploration

```bash
# Start with light mode
/ui/iterate-design build a settings page

# Add dark mode variations
/ui/iterate-design iterate on ui-1.html create 3 dark mode variations with different color schemes
```

---

## ✅ Best Practices

### When to Use Each Command

| Command | Use Case | Speed | Output |
|---------|----------|-------|--------|
| `/ui/extract-design-system` | Have a mockup to reference | Fast (~30s) | JSON + notes |
| `/ui/iterate-design` | Quick UI prototyping | Medium (~2-3 min) | 3 HTML files |
| `/execute-parallel-agents` | Production app iteration | Slow (~15-30 min) | 3 Next.js apps |

### HTML Iterations vs. Worktree Iterations

**Use HTML iterations (`/ui/iterate-design`) when:**
- ✅ Exploring design concepts quickly
- ✅ Creating prototypes for client review
- ✅ Testing layout ideas
- ✅ You don't need full Next.js features

**Use worktree iterations (`/execute-parallel-agents`) when:**
- ✅ Modifying existing production app
- ✅ Need full Next.js/React functionality
- ✅ Testing with real data and APIs
- ✅ Ready to commit and deploy

### Design System Best Practices

1. **Always extract design system first** if you have a reference mockup
2. **Review the generated JSON** - adjust colors/spacing if needed
3. **Keep design systems consistent** across projects
4. **Version control design-system.json** for team collaboration

### Parallel Agents Best Practices

1. **Keep agents focused** - give clear, specific design directions
2. **Review all variations** - sometimes the "worst" has the best idea
3. **Mix and match** - combine elements from different variations
4. **Iterate progressively** - don't expect perfection in round 1
5. **Clean up worktrees** - they consume disk space

### Git Workflow

```bash
# Before using /execute-parallel-agents
git status                    # Ensure clean working directory
git add . && git commit       # Commit any pending changes

# After choosing a variation
git merge ui-variation-2-modern
git push

# Cleanup
git worktree remove trees/ui-variation-1-minimalist
git branch -D ui-variation-1-minimalist
```

---

## 🐛 Troubleshooting

### Commands not appearing

**Problem:** Slash commands don't show up in Claude Code

**Solution:**
1. Restart Claude Code
2. Check `.claude/commands/` directory exists
3. Verify markdown files have proper frontmatter (`---` headers)

### Parallel agents fail

**Problem:** Sub-agents error during execution

**Solution:**
1. Check if design-system.json exists (for `/ui/iterate-design`)
2. Ensure git repository is clean (for `/execute-parallel-agents`)
3. Verify sufficient disk space for worktrees
4. Try running agents sequentially if parallel fails

### Worktree creation fails

**Problem:** `git worktree add` errors

**Solution:**
```bash
# Check existing worktrees
git worktree list

# Remove stale worktrees
git worktree prune

# Ensure branch doesn't already exist
git branch -D ui-variation-name
```

### HTML files look broken

**Problem:** Generated HTML doesn't render correctly

**Solution:**
1. Open browser console to check errors
2. Verify design-system.json was loaded correctly
3. Check for JavaScript errors
4. Try different browsers

---

## 🎯 Tips & Tricks

### Speed up iterations

```bash
# Create custom design directions
/ui/iterate-design try: brutalist, swiss design, vaporwave aesthetics

# Combine multiple styles
/ui/iterate-design merge ui-1.html (layout) with ui-3.html (colors)
```

### Extract from live websites

```bash
# Take a screenshot, then:
/ui/extract-design-system /path/to/screenshot.png
```

### Create themed variations

```bash
/ui/iterate-design create 3 versions: winter theme, summer theme, autumn theme
```

### Component-specific iterations

```bash
/ui/iterate-design design 3 navigation bar variations: sticky, hidden, mega-menu
```

---

## 📚 Resources

- **Original Video Tutorial:** https://www.youtube.com/watch?v=YJ3Z9XhlF5w
- **Claude Code Docs:** https://docs.claude.com/claude-code
- **Git Worktree Docs:** https://git-scm.com/docs/git-worktree
- **TailwindCSS:** https://tailwindcss.com
- **Next.js:** https://nextjs.org

---

## 🤝 Contributing

This is a custom configuration for your project. Feel free to:

- Modify `.claude/claude.md` with your own design principles
- Add custom commands in `.claude/commands/`
- Adjust design system templates
- Share improvements with the team

---

## 📄 License

This configuration is part of your project and follows your project's license.

---

**Happy designing! 🎨✨**

*Transform Claude Code into your personal UI design assistant with parallel iteration superpowers.*
