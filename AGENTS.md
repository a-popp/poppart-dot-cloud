# PopPart Cloud agent notes

<!-- BEGIN MANAGED WORKSPACE BLOCK v1 -->

## Unified workspace control plane

- This block and the `.devin` shims are generated from `E:\Developer\.devin`: change the canon there and regenerate, never the copies. This project's own instructions own its architecture and workflow.
- Never commit, print or casually read secrets, dotenv files, private keys, machine-local MCP files or token-bearing KitWright URLs.
- Get explicit approval before destructive filesystem or git operations, cloud/email/DNS mutations, purchases or publishing. Never claim verification you did not perform.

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
