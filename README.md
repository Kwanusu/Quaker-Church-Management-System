# Friends Church website

The web client for Friends Church (Quakers). Visitors can find a meeting, read the King James Bible and search *Nyimbo Za Injili* without signing in. Each church has its own worship calendar, weekly queries, departments and fellowship rooms. Clerks use the same site to maintain the register and prepare services.

This repository contains the React 19 application. The [Django API](https://github.com/Kwanusu/Quaker-Church-Management-) owns the records, checks permissions and handles WebSocket connections.

[Local setup](#local-setup) · [Routes](#routes-and-church-addresses) · [Design tokens](#design-tokens) · [Testing](#testing) · [Release](#release)

## Local setup

Use Node.js 22, as specified in [`.node-version`](.node-version), and npm. Start the [backend](https://github.com/Kwanusu/Quaker-Church-Management-#local-setup) on `127.0.0.1:8000`. In a second terminal, run these commands from the directory containing `package.json`.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). On a fresh database the directory is empty. The [Bible](http://localhost:5173/bible) and [Hymnal](http://localhost:5173/hymnal) should already work. Search the hymnal for a number and open a result to check that both the list and lyrics load.

The [Vite development server](vite.config.js) proxies `/api`, `/ws`, `/media` and `/health` to Django. Leave `VITE_API_URL` empty for this setup. If Vite starts on another port, check that the backend allows that origin and builds email links for the same address.

To try the full Clerk workflow, follow [Set up a church](https://github.com/Kwanusu/Quaker-Church-Management-#set-up-a-church). Use separate browser profiles for the reviewer and the invited Clerk.

## Routes and church addresses

The platform and each church share the same build. [App.jsx](src/App.jsx) selects the route tree, and [tenant.js](src/tenant.js) resolves the church from the hostname.

| Destination | Platform or local path | Church subdomain |
| --- | --- | --- |
| Directory or church home | `/` or `/c/:slug` | `/` |
| Bible | `/bible` or `/c/:slug/bible` | `/bible` |
| Hymnal | `/hymnal` or `/c/:slug/hymnal` | `/hymnal` |
| Worship and weekly queries | `/c/:slug/worship`, `/c/:slug/queries` | `/worship`, `/queries` |
| Departments and messages | `/c/:slug/departments`, `/c/:slug/fellowship` | `/departments`, `/fellowship` |
| Church management | `/c/:slug/manage` | `/manage` |
| Sign-in and account | `/login`, `/register`, `/account` | Same paths |
| Church requests and invitations | `/request-onboarding`, `/accept-invite/:token` | Platform only |
| Platform administration | `/admin-dashboard` | Platform only |

The platform hymnal contains global books. Within a church, it also lists that meeting's own books and optional catalog selections. Global books are read-only for church leaders.

**Sign-in belongs to the current origin.** A Clerk who accepts an invitation on the platform may need to sign in again on the church subdomain. Until publication, a signed-out visitor sees a 404 for that church.

### Try subdomains locally

Set `VITE_TENANT_BASE_DOMAIN=localhost:5173` in the frontend's `.env.local`. Set `TENANT_BASE_DOMAIN=localhost:5173` and `TENANT_URL_SCHEME=http` in the backend's `.env`. Restart both servers and open `http://<slug>.localhost:5173` using a church that exists in your local database. Use `http://localhost:5173` for the platform.

## Configuration

Copy [`.env.example`](.env.example) to `.env.local` only if you need overrides. Restart Vite after editing it. **Every `VITE_*` value is visible to the browser.** Keep database credentials, signing keys, SMTP passwords and stream keys on the server.

| Variable | Purpose |
| --- | --- |
| `VITE_DEV_BACKEND` | Development proxy target. Defaults to `http://127.0.0.1:8000`. |
| `VITE_API_URL` | API origin, without `/api/v1`. The client derives the WebSocket address from it. |
| `VITE_TENANT_BASE_DOMAIN` | Base hostname for church subdomains. Leave empty for local path routing. |
| `VITE_DJANGO_ADMIN_URL` | Optional link to Django administration when it uses a separate address. |
| `VITE_PLATFORM_NAME`, `VITE_PLATFORM_SUBTITLE`, `VITE_PLATFORM_TAGLINE` | Platform branding. Each church supplies its own name and logo through the API. |

## Working on the client

| Task | Start here |
| --- | --- |
| Add a church page | [Routes](src/App.jsx), [church navigation](src/church/ChurchLayout.jsx) and [church context](src/church/ChurchContext.jsx) |
| Change sign-in or session renewal | [Auth provider](src/auth/AuthContext.jsx) and [HTTP client](src/api/client.js) |
| Fetch records or add search | [Request and debounce hooks](src/hooks/useApi.js) |
| Change fellowship or live video | [WebSocket client](src/api/socket.js), [Fellowship](src/church/Fellowship.jsx) and [studio](src/church/StreamingSetup.jsx) |
| Edit the public and church hymnals | [Hymnal and song detail](src/church/Hymnal.jsx) |
| Change Clerk tools | [Manage](src/church/Manage.jsx), [People](src/church/People.jsx) and [Departments](src/church/Departments.jsx) |

Use the current church's `api` helper for requests and `base` for links. A hard-coded `/c/:slug` link will point to the wrong place on a subdomain. Keep the default authentication behaviour of `useApi` for church pages so members can preview a church during setup.

The Recording Clerk can manage people and local hymn books. The Clerk also manages worship, queries, departments, streaming and church settings. [Route guards](src/components/RequireRole.jsx) control what people see. The API enforces the permissions.

## Design tokens

Edit [`src/tokens.css`](src/tokens.css) to change the theme. [Base styles](src/index.css) import the tokens once. [Page styles](src/App.css) and shared components use them throughout the site.

| Change | Tokens |
| --- | --- |
| Brand and navigation | `--brand`, `--accent`, `--nav-bg`, `--nav-text`, `--sidebar-width`, `--sidebar-collapsed` |
| Page and panel colours | `--paper`, `--surface`, `--ink`, `--muted`, `--border` |
| Typography | `--font-base`, `--font-sans`, `--font-serif`, `--text-h1`, `--text-h2` |
| Spacing and layout | `--max`, `--gutter`, `--space-unit`, `--grid-gap`, `--section-padding` |
| Buttons and forms | `--button-bg`, `--button-hover`, `--button-radius`, `--field-height`, `--field-radius`, `--form-gap` |
| Cards | `--card-bg`, `--card-radius`, `--card-padding`, `--card-shadow` |
| Scripture and hymn lyrics | `--bible-size`, `--bible-leading`, `--lyrics-size`, `--lyrics-leading` |
| Fellowship | `--chat-mine-bg`, `--chat-received-bg`, `--chat-panel-height`, `--avatar-1` through `--avatar-7` |

To enlarge hymn lyrics alone, change the existing `--lyrics-size` declaration to `var(--type-130)`. To scale text throughout the site, change `--font-base`. The spacing suffix gives the default pixel size at a 2px unit. Responsive breakpoints stay in the stylesheets. [index.html](index.html) loads the font files.

## Testing

```sh
npm run lint
npm test
npm run build
```

The [Node tests](test/) cover token references, release configuration and WebSocket authentication. For a UI change, check the affected screen on a narrow viewport and with keyboard navigation. For a permission change, check the same URL as a Clerk, a member and a signed-out visitor.

### Troubleshooting

| Symptom | Check |
| --- | --- |
| The site loads but requests return HTML | Open [the proxied health endpoint](http://localhost:5173/health/). Check the API origin and confirm Django is running. |
| The church opens in Manage but its hymnal returns 404 | Check the signed-in origin, church slug and whether the request includes the current session. |
| Messages disconnect immediately | Check the WebSocket origin, email verification and room membership. The client authenticates in its first frame. |
| The Google button is missing | Check the backend's `GOOGLE_CLIENT_ID` and the browser origin registered with Google. |

## Release

The [Cloudflare Worker configuration](wrangler.jsonc) serves `dist/` on the platform domain and wildcard church subdomains. It falls back to `index.html` for direct links. The Django API runs separately.

1. Replace `yourdomain.com` in both route patterns and both zone names. Keep JSON comments on their own lines.
2. Set `VITE_API_URL` to the separate HTTPS API origin and `VITE_TENANT_BASE_DOMAIN` to the base domain in the build environment. Set the same GitHub repository variables for the [release check](.github/workflows/checks.yml).
3. Run `npm run build:release` to validate the routes and build the site. Use `npm run deploy:dry` to check the Wrangler package without publishing.
4. Follow the [deployment guide](https://github.com/Kwanusu/Quaker-Church-Management-/blob/main/docs/DEPLOYMENT.md) for DNS, API origins and the `prod` branch. The manual command `npm run deploy` publishes the Worker.

After release, open a hymn directly on the platform, reload a church page on its subdomain and exchange a message between two signed-in browsers. Rebuild whenever a public environment variable changes.
