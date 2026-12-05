---
version: 1
slug: "frontend-src-pages-adminpage-jsx"
primary_target: "frontend/src/pages/AdminPage.jsx"
related_targets: ["frontend/src/pages/AdminPage.css","frontend/src/index.css"]
---

# Admin dashboard

## Surface

Route `/admin` in `frontend/src/pages/AdminPage.jsx`. Mode: Operate.

## User and task

Sandip signs in to scan unread contact messages, search and filter the inbox, open a message, reply by email, or delete it. He also checks anonymous aggregate portfolio page views and which sections receive views.

## States and constraints

Preserve admin-key sign-in, logout, message read/unread state, search, filters, reply links, and delete confirmation. Keep login, loading, wrong-key, server-error, empty-inbox, no-search-results, and expanded-message states clear. New analytics are aggregate daily page and section view counts only; do not store or display names, IP addresses, device identifiers, or unique-visitor claims. Make the time range explicit and explain that views are not people.

## Direction contract

THESIS: Lead with a readable portfolio-insights overview while keeping the message inbox one step below, never disguising analytics as identified visitors.

OWN-WORLD: Inherit Project Release Notes: charcoal #151a22, cool off-white #f0f3ed, acid green #b8ec52, and muted slate #66717d. Keep the compact grotesque and monospace record labels, crisp row rules, and the same restrained index marker. In Operate mode the world contributes only type, palette, density, and that signature marker; the dashboard keeps standard web navigation, forms, buttons, tables, and chart conventions.

STORY: After sign-in, the administrator reads page-view totals and the selected time range, checks the daily trend and most-viewed sections, then searches or filters messages and replies or deletes from the message detail.

FIRST VIEWPORT: A standard top bar identifies the message dashboard and logout. The overview heading and time-range control lead into page views, total messages, and unread counts. A broad seven-day chart and a short section-view ranking occupy the next row; the inbox begins directly below with search and All/Unread controls.

FORM: Analytics-first overview, structure 1 in the seven-candidate list (dealt as option 2); seed:989e2165f12dc819.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
