# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Friends, faculty, colleagues, recruiters, and other visitors reviewing Sandip Maitra's work; Sandip uses the private admin dashboard to manage messages and review aggregate portfolio engagement.

## Product Purpose

Present Sandip's background, projects, skills, achievements, and experience, and make it easy for visitors to contact him about roles, collaboration, or other opportunities.

## Positioning

A personal portfolio demonstrating full-stack, real-time collaboration, browser game, satellite-data, and hardware projects through the work and background of a B.Tech Computer Science and Engineering student.

## Operating Context

Visitors browse the public portfolio and can use its contact form. The administrator signs in to review, search, filter, reply to, and delete contact messages, and to inspect anonymous aggregate page and section views.

## Capabilities and Constraints

- The frontend is a React/Vite web app; the backend is Express, MongoDB, and Mongoose.
- Projects are fetched from `/api/projects`; contact submissions are stored and may also be emailed.
- The existing admin inbox is protected by an admin key.
- Aggregate analytics may record page and section view counts, but must not identify individual visitors or collect personal identifiers.
- Preserve existing portfolio content, contact behavior, project details, résumé access, and admin inbox actions unless the user requests changes.

## Evidence on Hand

- Portfolio content and project details: `frontend/src/App.jsx` and `backend/data/projects.json`.
- Profile image: `frontend/public/profile.png`.
- Résumé: `frontend/public/Sandip_Maitra_CV.pdf`.
- Contact message data: `backend/models/Contact.js`.
- Do not invent endorsements, outcomes, employers, credentials, or visitor identities.

## Product Principles

- Let the work and real background speak for themselves.
- Make it straightforward to explore projects and make contact.
- Keep inbox tasks quick to scan and act on.
- Report portfolio engagement only in anonymous aggregate form.
