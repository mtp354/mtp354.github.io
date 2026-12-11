# Capture the Flag easter egg

The Capture the Flag game (repo: `mtp354/CTF`) becomes a hidden part of
this site. Visitors find it with the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) or five
quick taps on the profile photo. The game runs on its own server. This site
only holds the hidden way in.

## What lives where

| Piece | Location |
|---|---|
| Hidden launch page, `/ctf/` (not linked, not in the sitemap, `noindex`) | `_pages/ctf.html` |
| Trigger script (loaded only when `ctf.enabled` is true) | `assets/js/ctf-easter-egg.js` |
| On/off switch and server address | `ctf:` block in `_config.yml` |
| Game, browser build, room host | the CTF repo |
| Running game (client files and room socket) | a dedicated server, e.g. `ctf.mtprest.com` |

While `ctf.enabled` is false, nothing loads the trigger script and `/ctf/`
just says "Nothing to see here… yet."

## Why the game can't run on GitHub Pages

The browser build runs its engine threads only on a cross-origin-isolated page.
That takes the `Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp` response headers
(`tools/ctf/runtime-http.json` in the CTF repo). GitHub Pages can't send custom
headers. An isolated game also can't run inside an iframe on a site that isn't
isolated. So `/ctf/` links out to the game server instead of embedding the game.

## What the game server must provide

One HTTPS origin (say `https://ctf.mtprest.com`) that serves:

| Request | Answer |
|---|---|
| `GET /game/index.html?map=ctf&server=wss://ctf.mtprest.com/ws` | The browser build, with the COOP/COEP/CORP headers and the content policy from `runtime-http.json` (`connect-src` must include `wss://ctf.mtprest.com`) |
| `wss://ctf.mtprest.com/ws` | The room WebSocket |
| `GET /healthz` | Any HTTP response. The launch page shows "server is up" if it gets an answer at all |

This is the same layout `tools/ctf/lan_room.py` already serves on a LAN
(`/game/…` files plus a `/ws` tunnel on one port). The `/ctf/` page builds the
join link from `server`, `client_path`, `map` and `socket_path` in `_config.yml`,
so a different host or path needs only a config change.

## Work left in the CTF repo before going public

1. **Certificates.** The LAN host signs with its own certificate authority,
   which vouches only for private addresses. A public host needs a publicly
   trusted certificate. One option is a reverse proxy (Caddy or nginx with
   Let's Encrypt) in front of a host mode that listens on loopback and puts the
   public hostname in its join links.
2. **Access control.** The LAN host admits any page origin and has no invite
   code. On the internet it should check the WebSocket `Origin` header (allow
   the game's own origin and `https://www.mtprest.com`), cap rooms and players,
   and rate-limit new connections.
3. **Platform.** The host exits unless it runs on Windows. Either rent a Windows
   server or add a Linux build of the host.
4. **Art.** The current textures are extracted from a local Warcraft III install
   (see the CTF repo's `usernotes.md`). Those belong to Blizzard and can't be
   served publicly. A public build needs original or properly licensed art.
5. **Health route.** Answer `GET /healthz`. A `204 No Content` is enough.

## Going live

1. Point DNS for the game host at the server: a `CNAME` (or `A` record) for
   `ctf`, set wherever `mtprest.com` is managed. `www` stays on GitHub Pages.
2. Deploy, open `https://ctf.mtprest.com/game/index.html` and check that
   `crossOriginIsolated` is `true` in the browser console.
3. In `_config.yml` set `ctf.enabled: true`, and fix `ctf.server` if the host
   differs. Push.
4. On the live site, type the Konami code on any page. `/ctf/` should say the
   server is up, and **Enter the arena** should open the game.

To switch it off again, set `ctf.enabled: false` and push.
