---
name: Sandip Maitra Portfolio
description: An open project log with a restrained, high-contrast editorial interface.
colors:
  accent: "#b8ec52"
  accent-ink: "#151a22"
  dark-bg: "#151a22"
  dark-surface: "#20262e"
  dark-surface-raised: "#272e36"
  dark-line: "#3b434b"
  dark-text: "#f0f3ed"
  dark-muted: "#aab3bb"
  light-bg: "#f0f3ed"
  light-accent: "#416e0b"
  light-text: "#19221f"
  light-muted: "#4b5a53"
  light-line: "#bdc6bd"
  error: "#ff8b7e"
typography:
  display:
    fontFamily: "Barlow, Arial, sans-serif"
    fontSize: "clamp(58px, 8vw, 96px)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Barlow, Arial, sans-serif"
    fontSize: "clamp(30px, 4vw, 46px)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Barlow, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.1em"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "92px"
  section-mobile: "64px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    padding: "11px 16px"
    height: "46px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.dark-text}"
    padding: "11px 16px"
    height: "46px"
  panel:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-text}"
    padding: "20px"
  field:
    backgroundColor: "{colors.dark-bg}"
    textColor: "{colors.dark-text}"
    padding: "12px 13px"
---

## Overview

The public portfolio reads like an open project release log: candid, technical, and easy to scan. The admin dashboard shares its visual language but behaves like an operations tool, prioritizing readable metrics, clear state, and familiar inbox controls. Keep the work and information hierarchy ahead of decoration.

## Colors

Use the charcoal surface and warm off-white text as the dark-theme default. Acid green is the single high-attention accent for primary actions, active states, and data marks; reserve it rather than using it as a large background. The light theme uses the same restrained contrast with a deep olive accent. Muted text is for secondary information only, and borders separate records without adding card-like chrome.

## Typography

Barlow is self-hosted and used for display, headings, body copy, and controls. Use the supplied weight files rather than synthetic bold. Monospace labels are small metadata: section names, dates, status, and index marks. Keep display headings tightly tracked and body text comfortably readable.

## Layout

Use a centered content width near 1200px with fluid side gutters. The public page is a sequential reading experience: identity and portrait, profile, skills, indexed project log, milestones, experience, then contact. Project rows should remain an ordered list rather than becoming a generic equal-card grid. The admin page places range controls and aggregate totals first, followed by the daily chart and section ranking; keep the inbox below those insights.

On narrow screens, collapse two-column content to one column, keep the navigation usable without horizontal page overflow, and preserve the chart's labels and touch-sized controls. Section spacing contracts from the desktop rhythm to roughly 64px on phones.

## Elevation & Depth

Prefer flat surfaces and explicit one-pixel borders. The admin chart and panels may use the raised surface token for grouping; use the soft modal shadow only to establish dialog depth. Do not add glass, blur, ambient gradients, or decorative orbs.

## Shapes

Use square corners as the default. Borders and spacing define grouping; avoid pill-shaped buttons, rounded card grids, and decorative outline treatments. Compact tags and range controls should read as precise utility labels.

## Components

- **Primary button:** solid accent, dark-theme ink, clear action wording, and a visible focus ring.
- **Outline action:** transparent surface with a one-pixel border; accent the border and text on hover.
- **Project row:** sequential build index, title, concise factual summary, a small stack of technology tags, and a clear open affordance.
- **Milestone row:** factual date, preserved badge, title, and one-line detail; do not invent release versions or dates.
- **Admin metric and chart:** use tabular numbers, direct labels, and ordinary chart conventions; no gradients or decorative illustration.
- **Inbox message:** unread state is indicated by the accent dot and subtle surface tint. Expand in place; keep reply and delete actions explicit.
- **Theme toggle:** retain a text alternative and visible keyboard focus.

## Do's and Don'ts

- Do keep project, education, experience, achievement, social, CV, and contact facts intact.
- Do describe analytics as aggregate page and section views, never as unique people or identified visitors.
- Do keep focus, hover, loading, empty, error, and disabled states legible in both themes.
- Do use the index language for real collections, not invented version numbers or release dates.
- Don't reintroduce gradients, glassmorphism, floating particles, or decorative animation.
- Don't turn the dashboard into a stack of generic metric cards or hide inbox controls below unnecessary decoration.
- Don't use the accent for large areas or secondary copy.
