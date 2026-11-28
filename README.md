# PC Cleanup

Windows storage explorer and cleanup review tool. Version 0.6.0 replaces immediate card actions with a persistent review queue, protected items and recovery records.

## Update the installed app

Open the existing app and check for updates. After version 0.6.0 downloads, restart to install it. In the new interface, the update controls are in **Settings → App updates**. Existing Keep decisions with stored paths and recoverable history entries are migrated. No reset is required. Old grouped decisions did not store every path, so they cannot all be reconstructed.

## AI setup

Core scanning, Keep rules, installed application protection and recovery work without AI.

1. Open **Settings → AI connection**.
2. Choose a provider and model below.
3. Paste that provider's API key. Ollama needs no key.
4. For cloud providers, read and enable metadata sharing.
5. Choose **Save connection**, then **Test connection**.

| Provider | Setup | Model |
| --- | --- | --- |
| OpenRouter | Create a key at [OpenRouter](https://openrouter.ai/keys). Free quotas and provider policies apply. | `openrouter/free`, or a tool-capable model ending in `:free`. Paid model IDs are rejected. |
| Google Gemini | Create a key at [Google AI Studio](https://aistudio.google.com/apikey). For no charges, use a project without billing. The app cannot inspect your billing status. Free-tier data may be used to improve Google's products. | `gemini-3.1-flash-lite`. Check [current availability and pricing](https://ai.google.dev/gemini-api/docs/pricing). |
| Ollama | Install [Ollama for Windows](https://ollama.com/download/windows), then run `ollama pull qwen3:8b`. Keep Ollama running. Uses local RAM/GPU and storage. | `qwen3:8b`, or another downloaded model supporting tool calling. Models named as cloud models are rejected. |
| Claude | Existing encrypted Claude keys remain available when this provider is selected. Paid AI must be explicitly enabled. | `claude-sonnet-5-5`, or another supported model ID. |

There is no automatic provider fallback, paid fallback or paid web-search plugin. Rate limits stop the request. API keys are encrypted using Windows safeStorage, separately for each provider. Do not paste keys in GitHub, chat messages, logs or source files.

The assistant can send scanned names, paths and project references to the selected provider. Sensitive-looking and user-protected files are excluded from its index. This filtering is heuristic; cloud use still requires consent. Eye explanations send the selected item's name and metadata without its full path or file contents. Choose Ollama to keep inference local.

## Explain a file

Use the eye button beside a file. Local evidence includes installed application records and, for executables, publisher/signature metadata. Choose **Explain with AI** for an interpretation, or **Research official sources** to retrieve applicable curated documentation for Rockstar, Epic/Unreal, Adobe, Steam and OneDrive. Source retrieval failures are displayed. This is not an unrestricted internet search. Unknown software may have no matching guide.

An identified publisher or matching file contents do not prove that removal is safe. Complete project dependency analysis is not guaranteed. The AI cannot override application protection or your Keep rules, and its plans only enter Review.

## Cleanup and recovery

- **Largest files** shows individual files across scanned subfolders, sorted by size, with name/path/type/size filters and pagination. Windows on-disk allocation is shown when available; shared hard links can still make per-file totals differ from physical usage.
- **Cleanup** groups candidates without preselecting removal. Similar photos, version names and extracted-looking archives are review hints.
- **Protected items** persist independently of activity history. A protected child also blocks changing its parent folder. Known installations, game libraries, system paths and links are protected.
- **Review changes** stores the exact selected actions and metadata snapshots. Execution rechecks source metadata, protection rules, destinations and any duplicate keeper. Changed or failed items remain visible.
- Personal removals move to **PC Cleanup Holding** on the same drive. They remain recoverable and still occupy disk space. If the drive does not permit creating the holding folder, the operation fails and leaves the original intact.
- **Recovery & history** retains operation records without a 400-entry cutoff. Restore avoids overwriting an existing file. Permanent deletion requires a separate native confirmation and rejects changed recovery contents. Earlier-release recovery records can be restored but are not permanently deleted through the new purge action.
- Cache cleanup is permanent and labelled accordingly. It only operates on reviewed allowlisted files, rechecks process state and file metadata, respects Keep rules, and never recursively deletes remaining directories. Stop leaves unprocessed files intact.

Saved scan results are timestamped. Rescan after external changes. The scanner reports excluded, unreadable, linked and depth-limited locations; they are not treated as empty. It does not automatically fetch cloud file contents or claim a whole-volume forensic accounting.

## Development and validation

Use Node 24 on Windows:

```powershell
npm ci
node node_modules/electron/install.js
npm test
npm run test:ui
npx electron-builder --win nsis --x64 --publish never
node test/packaged-smoke.cjs
```

Tests use isolated fixtures. Cache deletion tests mock filesystem IO; Windows UI tests exercise actual staged rename and recovery operations on fixtures. Provider request tests validate adapters without a user's API account. A connection test in Settings verifies the selected account/model after setup.

The GitHub release workflow runs regression and UI tests before publishing the installer, blockmap and `latest.yml` for the existing electron-updater feed. Releases are built on main pushes or version tags. Installer signing remains unconfigured, as in prior releases.
