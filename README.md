# NAVA — Gift & Invite

NAVA is a React + Vite frontend with an Express API and PostgreSQL backend.

## Frontend update

The homepage has been rebuilt around the editorial ivory / watercolor / teal direction:
- Full-height hero with the NAVA brand and liquid-glass inspired artwork.
- Gallery showcase immediately after the hero.
- Trust section, product roadmap, order process, custom-design inquiry, FAQ and footer.
- Standalone `/gallery` page with category filters and preview modal.
- Exactly three initial catalog designs. Smart invitation links and gift links are marked as coming soon and are not orderable.

The previous frontend component skeleton has been replaced. The Express backend, Prisma schema, Docker setup, Nginx API proxy and local IranYekanX font assets are retained.

## Run

```bash
cd frontend
npm install
npm run dev
npm run build
```

The frontend requests templates from `/api/templates`; if the API is unavailable or has no active records, it uses the three local presentation records. The custom-design form is presentation-only until the corresponding Express endpoint is implemented.

## Backend

The existing Express + Prisma backend is retained unchanged in this frontend-focused revision.
