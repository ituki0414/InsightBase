---
description: List all saved versions of a design iteration
---

# List Design Versions

Display version history for a specific design iteration.

**Usage:** `/ui/list-versions [iteration-id]`

**Example:**
```bash
/ui/list-versions ui-2
```

---

## Your Task:

1. **Read version index:**
   - File: `ui-iterations/.versions/index.json`
   - Extract versions for `{{iteration-id}}`

2. **Display version history:**

   ```
   📋 Version History: ui-2

   v1.2.0 (Latest)
   ├── Date: 2025-01-22 15:45
   ├── Message: "Added animations and micro-interactions"
   └── File: .versions/ui-2/v1.2.0.html

   v1.1.0
   ├── Date: 2025-01-21 10:30
   ├── Message: "Dark mode support added"
   └── File: .versions/ui-2/v1.1.0.html

   v1.0.0
   ├── Date: 2025-01-20 09:00
   ├── Message: "Client approved - initial release"
   └── File: .versions/ui-2/v1.0.0.html

   Total: 3 versions
   ```

3. **Provide actions:**
   ```
   Actions:
   - To restore version: /ui/restore-version ui-2 1.1.0
   - To compare versions: /ui/compare-versions ui-2 1.1.0 1.2.0
   - To delete version: /ui/delete-version ui-2 1.0.0
   ```

---

## If no versions exist:

```
ℹ️ No versions saved for ui-2

To save current state as a version:
/ui/save-version ui-2 "Your message here"
```

---

## Advanced Options:

Add filters:
```bash
/ui/list-versions ui-2 --since="2025-01-20"
/ui/list-versions ui-2 --limit=5
/ui/list-versions ui-2 --author="Claude AI"
```
