---
name: push-update-wsl-staging
description: Push WordPress updates to staging VPS (root@dragonelectronics.net). Covers single-file SCP and full plugin tarball deploy. Use when the user asks to push to WSL, push to staging, deploy to VPS, update remote/staging, or sync to dragonelectronics.net.
---

# Push Update to Staging VPS

Two deployment options: **simple file copy** (single file or few files, no tar/delete) or **full plugin/folder** (tarball + SCP + extract on VPS).

## When to Use

- User says "push to WSL", "push to staging", "deploy to VPS", or "update staging"
- After finishing implementation and user wants the same plugin/folder on staging
- Use only for the `wordpress-files` project (or when user specifies this workflow)

## Prerequisites

- SSH key configured for `root@dragonelectronics.net` (Windows OpenSSH keys at `C:\Users\NAZEEM\.ssh\`)
- Staging path on VPS: `/root/wordpress-files/` (plugins, themes, etc. under `wp-content/`)

## IMPORTANT — Use Windows native OpenSSH, not `wsl scp`

Windows 10/11 ships with a native OpenSSH client. **Always use `scp` and `ssh` directly in PowerShell** — they use the Windows SSH keys at `~/.ssh/` and don't hang waiting on WSL key configuration.

- Use `wsl bash -c "tar ..."` only for creating tarballs (Linux tar format).
- Use Windows native `scp` and `ssh` for all transfers and remote commands.
- Do NOT use `wsl scp` — it uses WSL's SSH keys which may not be configured, causing silent hangs.

## Choose the workflow

- **Single file or a few files** (e.g. theme `functions.php`, one plugin file) → use **Simple file copy**. No compression, no deletion on VPS.
- **Whole plugin or folder** → use **Full plugin/folder deploy** (tarball + SCP + extract).

---

## Simple file copy (no tar, no delete)

Use when pushing one or a few files. Windows native `scp` with Windows path; existing file is overwritten.

**Template:**

```powershell
scp "WINDOWS_SOURCE_PATH" root@dragonelectronics.net:VPS_DEST_PATH
```

**Example (theme functions.php, DE-Webapp project):**

```powershell
scp "c:\Users\NAZEEM\Documents\Projects\DE-Webapp\de-webapp\wordpress-files\wp-content\themes\twentytwentyfive-child\functions.php" root@dragonelectronics.net:/root/wordpress-files/wp-content/themes/twentytwentyfive-child/
```

For multiple files run separate `scp` calls; destination must be an existing directory (trailing `/`).

---

## Full plugin/folder deploy (tarball + SCP + extract)

> **IMPORTANT:** Always recreate the tarball fresh from current files before deploying. Never rely on a pre-existing `.tar.gz` — it may be stale and will deploy outdated files.

Use ` ; ` to chain steps in PowerShell (not `&&`).

**Template (all-in-one):**

```powershell
wsl bash -c "cd WINDOWS_MOUNT_PLUGINS_PATH && tar -czf PLUGIN_FOLDER.tar.gz PLUGIN_FOLDER/" ; scp "WINDOWS_PLUGINS_PATH\PLUGIN_FOLDER.tar.gz" root@dragonelectronics.net:/root/wordpress-files/wp-content/plugins/ ; ssh root@dragonelectronics.net "cd /root/wordpress-files/wp-content/plugins && rm -rf PLUGIN_FOLDER && tar -xzf PLUGIN_FOLDER.tar.gz"
```

**Example (dragon-electronics-core, DE-Webapp project):**

```powershell
wsl bash -c "cd /mnt/c/Users/NAZEEM/Documents/Projects/DE-Webapp/de-webapp/wordpress-files/wp-content/plugins && tar -czf dragon-electronics-core.tar.gz dragon-electronics-core/" ; scp "c:\Users\NAZEEM\Documents\Projects\DE-Webapp\de-webapp\wordpress-files\wp-content\plugins\dragon-electronics-core.tar.gz" root@dragonelectronics.net:/root/wordpress-files/wp-content/plugins/ ; ssh root@dragonelectronics.net "cd /root/wordpress-files/wp-content/plugins && rm -rf dragon-electronics-core && tar -xzf dragon-electronics-core.tar.gz"
```

## Path Reference

| Context | wNuxt/woonuxt project | DE-Webapp/de-webapp project |
|---|---|---|
| Windows | `c:\Users\NAZEEM\Documents\Projects\wNuxt\woonuxt\wordpress-files` | `c:\Users\NAZEEM\Documents\Projects\DE-Webapp\de-webapp\wordpress-files` |
| WSL (mount) | `/mnt/c/Users/NAZEEM/Documents/Projects/wNuxt/woonuxt/wordpress-files` | `/mnt/c/Users/NAZEEM/Documents/Projects/DE-Webapp/de-webapp/wordpress-files` |
| VPS | `/root/wordpress-files` | `/root/wordpress-files` |

Plugins under `wp-content/plugins/`, themes under `wp-content/themes/`, etc.

## Execution Notes

- **Simple file copy:** `scp "WINDOWS_PATH" root@dragonelectronics.net:VPS_PATH/`. Use Windows backslash paths for the source.
- **Full plugin deploy:** Always rebuild the tarball first via `wsl bash -c "tar ..."`. Use the **exact** plugin folder name for the tarball and the `rm -rf` target on the VPS.
- Chain steps with ` ; ` in PowerShell, never `&&` (not valid in older PowerShell versions).
