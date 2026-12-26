# Friends Church (Quakers) — Frontend

React + Vite website for the Quaker meeting, built on the Django API in `../../backend`.
Theme: the logo's blue (#1E4167), white and gold. Logo files are in `src/assets/` (`logo-mark.png`, `logo-full.webp`) and `public/` (favicon, app icon, social-share image).

## Design tokens

Edit [src/tokens.css](src/tokens.css) to restyle the site. Vite loads this file once through
`src/index.css`. Edit an existing declaration inside `:root` and save to see the result during development.

| Change | Tokens to edit |
|---|---|
| Main brand, browser toolbar and navigation | `--brand`, or just `--nav-bg` for navigation |
| Actions, headings and accents | `--action`, `--action-hover`, `--heading`, `--accent` |
| Page, panels and text | `--paper`, `--surface`, `--ink`, `--muted`, `--border` |
| Typography | `--font-base`, `--font-sans`, `--font-serif`, `--text-h1`, `--text-h2` |
| Layout and density | `--max`, `--gutter`, `--space-unit`, `--grid-gap`, `--section-padding` |
| Sidebar and mobile navigation | `--sidebar-width`, `--sidebar-collapsed`, `--drawer-width`, `--mobilebar-height` |
| Primary buttons | `--button-bg`, `--button-hover`, `--button-text`, `--button-radius`, `--button-padding` |
| Cards and forms | `--card-bg`, `--card-radius`, `--card-shadow`, `--field-bg`, `--field-radius`, `--form-gap` |
| Bible and hymnal | `--bible-size`, `--bible-leading`, `--lyrics-size`, `--lyrics-leading` |
| Chat and avatars | `--chat-mine-bg`, `--chat-received-bg`, `--chat-panel-height`, `--avatar-1` through `--avatar-7` |

For example, changing `--lyrics-size` to `var(--type-130)` enlarges hymn lyrics independently of the
Bible. Changing `--font-base` scales both. The spacing suffix gives the default pixel size at a
2px unit. Responsive breakpoints stay in the stylesheets, and external font files load in `index.html`.

When adding a feature, reuse semantic tokens in its styles. For a feature-specific setting, add an
alias in the feature section of the token file. Keep local state such as the collapsed sidebar in the
component stylesheet. Run `npm test` to check references and cycles, then check contrast and mobile layout.

## Pages

| Page | Who | API used |
|---|---|---|
| Home: weekly query, next 3 gatherings, live-stream button | Everyone | `/queries/active/`, `/schedules/upcoming/` |
| Worship & Events: upcoming/past, filter by type | Everyone | `/schedules/` |
| Hymnal: search by number/title/author, printable song page | Everyone | `/songs/` |
| Queries: archive of weekly queries | Everyone | `/queries/` |
| Sign in / out | Everyone | `/auth/login/`, `/auth/logout/`, `/auth/me/` |
| Fellowship: live chat rooms | Members, Recording Clerk, Clerk | `ws /ws/chat/<room>/` |
| Manage: add/edit/delete songs, queries and events | Recording Clerk (hymnal); Clerk (all) | `/songs/`, `/queries/`, `/schedules/` |

## Run in development

```bash
# terminal 1 — backend
cd ../../backend/quaker_church_mangement_system
python manage.py runserver          # http://127.0.0.1:8000

# terminal 2 — frontend
npm install
cp .env.example .env.local          # optional: set the church name, contact details
npm run dev                         # http://localhost:5173
```

Vite proxies `/api` and `/ws` to the backend, so no CORS setup is needed in development.

## Build for production

```bash
VITE_API_URL=https://api.your-meeting.org VITE_TENANT_BASE_DOMAIN=your-meeting.org npm run build:release
```

Replace the example domain throughout `wrangler.jsonc` before running the release build. Keep JSON comments on separate lines. Use `npm run build` for a local compilation check.

Serve `dist/` as a static site with a fallback to `index.html` (for client-side routes).
Also add the site's domain to the backend's `CORS_ALLOWED_ORIGINS` and `DJANGO_ALLOWED_HOSTS`.
The second one is needed because the chat WebSocket checks the origin.

## Structure

```
src/
  api/client.js        fetch wrapper: JWT, single shared token refresh, readable errors
  auth/AuthContext.jsx current user + role, login/logout
  hooks/useApi.js      data fetching with abort on change (no out-of-order results)
  components/          Layout (header/footer), EventCard, StreamPlayer, States, RequireRole, Logo
  pages/               Home, Worship, Hymnal, Queries, Login, Fellowship, Manage, NotFound
  config.js            church name, roles, labels (edit .env.local rather than this file)
  index.css            theme tokens (colours, type, buttons, forms)
  App.css              layout and page styles
```

Role checks in the UI only hide controls. The API enforces the same rules, so a hidden button is never the only protection.

## Accounts & email (added)

| Page | Purpose |
|---|---|
| `/register`, `/login` | Sign up / sign in with username **or email**, or **Continue with Google** (shown when the backend has `GOOGLE_CLIENT_ID`) |
| `/forgot-password` → `/reset-password/:uid/:token` | Password reset by email (link valid 2 h, single use) |
| `/verify-email/:token` | Confirm email (needed before joining churches, registering one, or messages) |
| `/account` | Name, email, phone, email preferences, change/set password, your churches |
| `/unsubscribe/:token` | One-click opt-out from announcement or reminder emails |
| `/admin-dashboard` | Platform admins only (the **Admin** button in the header): people & roles in any church, churches, accounts. See `backend/quaker_church_mangement_system/docs/PLATFORM_ADMINS.md` |
| `/c/:slug/manage?tab=streaming` | Clerk guide: camcorder → OBS → YouTube Live, with the church's encrypted stream key |

See `backend/quaker_church_mangement_system/docs/SETUP_EMAIL_GOOGLE_STREAMING.md` for configuration.

