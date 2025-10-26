# UI Iterations Directory

This directory stores HTML prototypes created during the design iteration process.

## Files

Each iteration is a self-contained HTML file:
- **ui-1.html** - First design variation
- **ui-2.html** - Second design variation
- **ui-3.html** - Third design variation

## Usage

1. Use `/ui/iterate-design` command to create parallel UI variations
2. Open each HTML file in a browser to preview
3. Choose the best variation to convert into React components

## Workflow

```bash
# 1. Extract design system from mockup
/ui/extract-design-system [image-url]

# 2. Create iterations
/ui/iterate-design build a modern dashboard

# 3. Preview in browser
open ui-iterations/ui-1.html
open ui-iterations/ui-2.html
open ui-iterations/ui-3.html

# 4. Iterate on preferred version
/ui/iterate-design iterate on ui-2.html with dark mode
```
