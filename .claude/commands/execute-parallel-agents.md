---
description: Execute parallel agents on different git worktrees for production Next.js iterations
---

# Execute Parallel Agents (Git Worktree)

Create multiple git worktrees and launch parallel agents to iterate on the **production Next.js application** with different UI variations.

**User Request:** {{arguments}}

---

## STEP 1: Parse User Requirements

Analyze {{arguments}} to determine:
1. **Number of variations** requested (default: 3)
2. **Design directions** (e.g., "nerdy style", "kid style", "gaming style")
3. **Specific components/pages** to modify
4. **Any special requirements**

---

## STEP 2: Create Git Worktrees

For each variation, create a separate git worktree:

```bash
# Example for 3 variations:
git worktree add -b ui-variation-1-[direction] ./trees/ui-variation-1-[direction]
git worktree add -b ui-variation-2-[direction] ./trees/ui-variation-2-[direction]
git worktree add -b ui-variation-3-[direction] ./trees/ui-variation-3-[direction]
```

**Branch naming convention:**
- `ui-variation-1-minimalist`
- `ui-variation-2-modern`
- `ui-variation-3-professional`
- (Use user's requested styles if specified)

**Important:**
- Create worktrees in `/trees/` directory
- Use descriptive branch names reflecting the design direction
- Ensure main branch is clean before creating worktrees

---

## STEP 3: Set Up Each Worktree

For each worktree created, run setup commands:

```bash
cd trees/ui-variation-1-[direction]
npm install  # or pnpm install / yarn install
```

**Note:** Do NOT start dev servers yet - agents will handle that.

---

## STEP 4: Launch Parallel Sub-Agents

Launch **N concurrent sub-agents** (one per variation), each working in its own worktree.

### Agent Template for Each Variation:

````markdown
**Task:** Implement [DESIGN_DIRECTION] UI variation for [COMPONENTS/PAGES]

**Working Directory:** `/trees/ui-variation-[N]-[direction]/`

**Design Direction:** [DESIGN_DIRECTION description]
- Style characteristics: [details]
- Color approach: [details]
- Typography style: [details]
- Component patterns: [details]

**Requirements:**
1. Work exclusively in your assigned worktree directory
2. Modify the following files: {{KEY_FILES}}
3. Maintain existing functionality while updating the UI
4. Use Next.js 14+ and TailwindCSS
5. Ensure responsive design (mobile, tablet, desktop)
6. Follow accessibility best practices

**Key Files to Modify:**
{{KEY_FILES_LIST}}

**Design Specifications:**
- Primary color theme: [color]
- Font style: [style]
- Component style: [style]
- Animation approach: [approach]

**Testing:**
- After changes, run: `npm run build` to verify no errors
- Optionally start dev server: `npm run dev` on a unique port

**Output:**
- Commit changes with message: "feat: [design-direction] UI variation"
- Do NOT push to remote
- Leave changes in the worktree for review

**Important:**
- Do NOT modify files outside your worktree
- Do NOT merge with main branch
- Each agent works independently
- Focus on UI/UX improvements while maintaining functionality
````

---

## STEP 5: Agent Coordination

**Master Agent (You) Responsibilities:**
1. Monitor all sub-agent progress
2. Ensure no conflicts between worktrees
3. Track completion status
4. Summarize results when all agents complete

**Sub-Agent Isolation:**
- Each agent has its own workspace (worktree)
- No shared state or files
- Independent git history
- Separate build outputs

---

## STEP 6: Results Summary

After all agents complete, provide:

1. **Completion Status:**
   - ✅ Variation 1 ([direction]): [Status]
   - ✅ Variation 2 ([direction]): [Status]
   - ✅ Variation 3 ([direction]): [Status]

2. **How to Review:**
   ```bash
   # Review Variation 1
   cd trees/ui-variation-1-[direction]
   npm run dev -- -p 3001

   # Review Variation 2
   cd trees/ui-variation-2-[direction]
   npm run dev -- -p 3002

   # Review Variation 3
   cd trees/ui-variation-3-[direction]
   npm run dev -- -p 3003
   ```

3. **How to Merge Preferred Variation:**
   ```bash
   # From main project root
   git merge ui-variation-[N]-[direction]
   ```

4. **How to Clean Up:**
   ```bash
   # Remove worktrees you don't want
   git worktree remove trees/ui-variation-[N]-[direction]
   git branch -D ui-variation-[N]-[direction]
   ```

---

## Safety Checks

Before creating worktrees:
- ✅ Verify current directory is a git repository
- ✅ Ensure working directory is clean (no uncommitted changes)
- ✅ Confirm main/master branch is up to date
- ⚠️ Warn if uncommitted changes exist

---

## Error Handling

If worktree creation fails:
- Check if branch name already exists
- Verify git repository status
- Ensure sufficient disk space
- Check directory permissions

If agent fails during execution:
- Log the error
- Continue with other agents
- Provide partial results
- Suggest manual intervention

---

## Example Usage

```bash
# User runs this command:
/execute-parallel-agents try three versions: nerdy style, kid style, gaming style

# System creates:
# - trees/ui-variation-1-nerdy/
# - trees/ui-variation-2-kid/
# - trees/ui-variation-3-gaming/

# Launches 3 parallel agents, each modifying UI in their direction
```

---

## Notes

- **Performance:** This is slower than simple HTML iterations due to full Next.js setup
- **Resource Usage:** Each worktree requires full node_modules (can be large)
- **Best For:** Production-ready iterations on existing Next.js apps
- **Not For:** Quick UI sketches (use /iterate-design instead)
