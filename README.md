# CIPHER — CSE Association Portal

The official website and admin console for **CIPHER**, the Computer Science & Engineering student association at St Joseph Engineering College (SJEC).

**1st Place — Build Blazer 2k26** (Cross-Year Web Design & Development Hackathon, Sept 2026) · Team Monkey Coders

**[Visit the live site](https://cipher-website-beta.vercel.app)** · **[Admin console](https://cipher-admin-rho.vercel.app)**

[![CIPHER hero, about collage and core team 3D carousel](docs/cover.jpg)](https://cipher-website-beta.vercel.app)

## What it does

- **Interactive hero:** Matrix-style canvas particle wordmark that reacts to mouse and touch, with a toggleable dark/light theme.
- **About & domains:** association overview, floating photo collage, and CSE domain cards.
- **Events & activities:** filterable events hub with photo galleries, detail modals, and association archives.
- **3D core team & contributors:** interactive 3D carousels for leadership and contributors with profile modals.
- **Join & contact forms:** validated applications and contact inquiries stored directly in PostgreSQL.
- **Protected admin CMS:** Google OAuth via Firebase Authentication (`ADMIN_EMAILS` allowlist) with CRUD for events, members, contributors, activities, domains, content, messages, applications, and media.
- **Zero fake image flashes:** clean loading skeletons on first visit with persistent `localStorage` caching of real API-fetched photos (never flashing outdated hardcoded screenshots).
- **Fast image pipeline:** client-side WebP compression before upload, `Cache-Control: no-store` on `/api/public/*` so admin updates show up immediately, and optimized static assets under `public/assets/`.

## Built with

React 19, TypeScript, Vite, Tailwind CSS, Express, Prisma, PostgreSQL (Neon), Firebase Auth, Vercel and Render.

## Run it on your computer

Frontend:

```bash
npm install
npm run dev
```

Build the frontend:

```bash
npm run build
```

Backend (`server/`):

```bash
cd server
npm install
npm run dev
```

Set the environment variables from `.env.example` (`DATABASE_URL`, Firebase Admin credentials, and optional Cloudinary keys).

## Project layout

- `src/pages/` & `src/components/`: public site routes, hero, collages, and 3D carousels
- `src/admin/`: protected CMS dashboard, Google login, and WebP `ImageUploader`
- `server/src/`: Express API, Prisma ORM, auth middleware, and image handling
- `public/assets/`: optimized logo, leader portraits, and about photos

Built by **Team Monkey Coders** (Melroy Luvis Almeida, Roy Prince Vegas, Amulya Dsouza & Keerthana Nair) for **Build Blazer 2k26** at SJEC (Cipher CSE Association × AgentBlazer Club).
