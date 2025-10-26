---
description: Save current design as a version snapshot
---

# Save Design Version

Save the current UI design iteration as a versioned snapshot for future reference.

**Usage:** `/ui/save-version [iteration-id] [message]`

**Example:**
```bash
/ui/save-version ui-2 "Client approved - v1.0"
/ui/save-version ui-3 "Added dark mode support"
```

---

## Your Task:

1. **Read the current iteration file:** `ui-iterations/{{iteration-id}}.html`

2. **Create version metadata:**
   ```json
   {
     "version": "1.0.0",
     "timestamp": "2025-01-20T10:30:00Z",
     "message": "{{message}}",
     "author": "Claude AI",
     "iterationId": "{{iteration-id}}",
     "changes": [
       "Added dark mode toggle",
       "Improved button contrast"
     ]
   }
   ```

3. **Save to version history:**
   - Create folder: `ui-iterations/.versions/{{iteration-id}}/`
   - Save HTML: `ui-iterations/.versions/{{iteration-id}}/v{{version}}.html`
   - Save metadata: `ui-iterations/.versions/{{iteration-id}}/v{{version}}.json`

4. **Update version index:**
   - Read/create: `ui-iterations/.versions/index.json`
   - Add entry:
     ```json
     {
       "iterations": {
         "ui-2": {
           "versions": [
             {
               "version": "1.0.0",
               "timestamp": "2025-01-20T10:30:00Z",
               "message": "Client approved - v1.0",
               "path": ".versions/ui-2/v1.0.0.html"
             }
           ],
           "latest": "1.0.0"
         }
       }
     }
     ```

5. **Confirm to user:**
   ```
   ✅ Version saved: ui-2 v1.0.0
   📁 Location: ui-iterations/.versions/ui-2/v1.0.0.html
   💬 Message: "Client approved - v1.0"
   ```

---

## Version Numbering:

- **Major (1.x.x):** Significant redesign
- **Minor (x.1.x):** New features added
- **Patch (x.x.1):** Small tweaks/fixes

Auto-increment based on previous version.

---

## Important:

- Always preserve the original file in `ui-iterations/`
- Versions are read-only snapshots
- Include screenshot preview (optional but recommended)
- Compress old versions if > 10 versions exist
