# Runtime Report — ORZU - Ladies Bags E-Commerce

Executed by the preview sandbox (backend: **local**) — the app
was booted in a real browser and walked through its golden-path flows.

## Verdict: ❌ 4 of 4 flow(s) failed at runtime

| Flow | Result | Detail |
|------|--------|--------|
| runtime-smoke.spec.ts › Flow 1: Landing Page Render › homepage hero, brand story, trending section, and newsletter form all render | ✗ FAIL | Error: browserType.launch: Failed to launch: Error: spawn /home/app/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell ENOENT Call log:   - <launchin |
| runtime-smoke.spec.ts › Flow 2: Browse Catalog & Search › product catalog renders grid, category filter works, search returns results | ✗ FAIL | Error: browserType.launch: Failed to launch: Error: spawn /home/app/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell ENOENT Call log:   - <launchin |
| runtime-smoke.spec.ts › Flow 3: Product Detail & Add to Cart › PDP shows product details, color/size selection works, "Add to Cart" updates cart badge | ✗ FAIL | Error: browserType.launch: Failed to launch: Error: spawn /home/app/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell ENOENT Call log:   - <launchin |
| runtime-smoke.spec.ts › Flow 4: Cart Flow › cart page shows added items with summary, clear cart shows empty state | ✗ FAIL | Error: browserType.launch: Failed to launch: Error: spawn /home/app/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell ENOENT Call log:   - <launchin |

## Screenshots
See `docs/screenshots/` for the captured renders of each flow.

_Run took 48s._
