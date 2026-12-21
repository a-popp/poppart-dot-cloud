# PopPart Cloud agent notes

<!-- BEGIN MANAGED WORKSPACE BLOCK v1 -->

## Unified workspace control plane

This repository is part of the `E:\Developer` unified agentic workspace. The root control plane lives in `E:\Developer\.devin`; this block and the portable `.devin/hooks/pre_tool_guard.py` copy are generated artifacts. Update the root canon and regenerate instead of hand-editing this managed block.

Precedence: this repository's `AGENTS.md` and project-specific `.devin` configuration own project architecture and workflow. The workspace layer contributes universal safety rules and routing context; it does not replace product, Unity, or upstream project instructions.

Universal safety rules:

- Never commit, print, expose, copy, or casually read real secrets, dotenv files, private keys, certificates, credential stores, machine-local MCP files, or token-bearing KitWright URLs.
- Do not perform destructive filesystem operations, git-history rewriting or force pushes, cloud/email/DNS mutations, domain purchases, real email sends, or repository publishing without explicit user approval for that action.
- Treat hooks and permission rules as guardrails, not proof of security. Use least-privilege credentials and prefer OAuth or project-scoped configuration over static broadly-scoped tokens.
- Do not claim verification that was not performed. If Unity, Blender, MCP services, tests, or external systems are unavailable, report that directly.
- Keep generated or managed files synchronized through `E:\Developer\.devin\scripts\generate_workspace_shims.py` and validate drift with `E:\Developer\.devin\scripts\validate_workspace.py`.
- External-service integrations are project opt-in and registry-driven. The authoritative catalog is `E:\Developer\.devin\workspace\integrations.json`; generated `.devin/mcp_config.json`, exact MCP permissions, `disabledTools`, and `.devin/guard-policy.json` must not be hand-edited.
- `.devin/mcp_config.json` is committable only because it must remain free of secrets and machine-local paths. `.devin/mcp_config.local.json` is ignored and may contain machine-local launch paths or credentials; never print or commit it.

External repositories under `Git Repositories/external/` are upstream-owned. Their instructions apply only inside those repositories and must not be generalized into owned projects.

<!-- END MANAGED WORKSPACE BLOCK -->

Personal static site for `https://www.poppart.cloud`: plain HTML/CSS/JavaScript with no build step and no dependencies.

## Layout and conventions

- `index.html` is the home page; `work.html`, `life.html`, `apps.html`, and `contact.html` are section pages.
- `styles.css` contains all styling and light/dark theme tokens.
- `theme.js` is a synchronous pre-paint script that prevents theme flash.
- `main.js` contains client-side behavior, including theme toggle, navigation, tabs, contact mailto behavior, and the music browser.
- Shared header/footer markup is inlined in each page. Keep all copies synchronized when editing navigation or footer structure.
- Each page has a strict Content-Security-Policy `<meta>` directive. Update `connect-src`/`media-src` deliberately if external sources change.
- The music browser calls the public OutSystems REST API and receives audio as base64 data URIs; the rest of the site is static.

## Local preview

```powershell
python -m http.server 8000
```

Use an HTTP origin rather than relying only on direct file opening, especially when testing the music browser.
