# 0011 · Control center reads its API URL and key at container start

Status: accepted · Date: 2026-12-21

## Context

The control center is a static single-page app. Vite would bake `VITE_API_BASE_URL` and `VITE_API_KEY` into the bundle at build time. That would mean one image per environment, and the API key would sit in every image pushed to the registry. CI builds the images once (2.4.3), and the same images must run locally and on the VM.

## Decision

The control-center image is the same everywhere. Its entrypoint writes `/srv/config.js` at container start, from `API_BASE_URL` and `API_KEY`: `window.__JSTALK_CONFIG__ = {"apiBaseUrl":"…","apiKey":"…"};`. The app (2.3) loads `/config.js` before its bundle and prefers these values over the build-time `VITE_*` ones, which stay as a fallback for development. The entrypoint accepts only a safe character set for both values (no quotes, no spaces), so plain `printf` writes valid JSON without escaping or extra tools, and it fails the start otherwise. `config.js` is served with `Cache-Control: no-store`.

## Alternatives considered

- **Build-time `VITE_*` only.** Simple, but one image per environment and the key baked into the registry image.
- **A backend proxy that adds the key.** Hides the key from the browser, but adds a server and logic to a static app. The key is a demo-level shared secret by design (ADR 0005), so this is not worth it.

## Consequences

- One image for local, CI and the VM; no key at build time.
- The key is visible to anyone who opens the control center, as it already was in a bundle.
- The control center's code must load `/config.js` (2.3). Without it the image still works, using the build-time fallback.
- Keys must use letters, digits and `._~-`.
