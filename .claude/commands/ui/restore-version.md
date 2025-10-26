---
description: Restore a previous version of a design iteration
---

# Restore Design Version

Restore a design iteration to a previous version.

**Usage:** `/ui/restore-version [iteration-id] [version]`

**Example:**
```bash
/ui/restore-version ui-2 1.0.0
```

---

## Your Task:

1. **Validate version exists:**
   - Check: `ui-iterations/.versions/{{iteration-id}}/v{{version}}.html`
   - If not found, list available versions

2. **Backup current version:**
   - Read current: `ui-iterations/{{iteration-id}}.html`
   - Auto-save as new version before restoring:
     ```bash
     /ui/save-version {{iteration-id}} "Auto-backup before restore to v{{version}}"
     ```

3. **Restore the version:**
   - Copy: `.versions/{{iteration-id}}/v{{version}}.html`
   - To: `ui-iterations/{{iteration-id}}.html`

4. **Update metadata:**
   - Add note to version index:
     ```json
     {
       "restoredFrom": "v{{version}}",
       "restoredAt": "2025-01-22T16:00:00Z"
     }
     ```

5. **Confirm to user:**
   ```
   ✅ Restored ui-2 to version 1.0.0

   Changes:
   - Current version backed up as v1.2.1
   - Restored from: v1.0.0 (2025-01-20)
   - Message: "Client approved - initial release"

   Next steps:
   - Preview: open ui-iterations/ui-2.html
   - If incorrect, restore again: /ui/restore-version ui-2 1.2.1
   ```

---

## Safety Features:

1. **Always backup before restore**
2. **Prevent restoring to current version**
3. **Confirm before overwriting**

---

## Warning:

```
⚠️ Warning: This will overwrite the current ui-2.html

Current version will be saved as v1.2.1 (auto-backup)

Proceed? (y/n)
```
