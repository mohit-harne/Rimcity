# RIMCITY Construction & Developers — Properties & Engineering Platform

Built with **Astro**, **React**, **GSAP + ScrollTrigger**, **Framer Motion**, **Lenis Smooth Scroll**, and **Tailwind CSS**, deployed as a full-stack SSR application on **Vercel**.

## Features
- **Brand Identity:** RIMCITY Construction & Developers (`स्वप्नपूर्तीची नवी पहाट...`), Camp, Amravati — led by **Er. Rehan Khan (D.C.E., B.E. Civil)**.
- **Motion & Scroll Choreography:** GSAP preloader curtain, Lenis smooth scroll synced to ScrollTrigger, parallax twilight hero with floating glass telemetry cards, velocity-reactive marquee, pinned 4-pillar architectural blueprint showcase, animated counters, and Framer Motion layout filtering & quick-view modal.
- **24/7 Admin Property Portal (`/admin`):** Password-protected admin dashboard to upload property images, publish new properties, toggle `Available` / `Sold Out` status in 1 click, and delete listings (with automatic blob/file cleanup).

## Deploying 24/7 on Vercel
1. Push this project to GitHub and import it into **Vercel** (Framework Preset: **Astro**).
2. In your Vercel Project → **Storage**, connect **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`) — and optionally **Upstash Redis** (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`) for sub-10ms catalog reads.
3. In Vercel Project → **Settings → Environment Variables**, set:
   - `ADMIN_PASSWORD` (your private admin password)
   - `ADMIN_SESSION_SECRET` (any long random string)
4. Deploy! Both the public showcase and `/admin` backend run 24/7 independently on Vercel.
