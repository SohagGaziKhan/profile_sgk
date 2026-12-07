# Portfolio Frontend

React + Vite + Tailwind CSS frontend for the REST API in `../server`. The page is split into reusable components and Home, About, Skills, Experience, Projects, Services, Blog, and Contact pages.

## Run locally

1. Start MongoDB, then configure and start the API as described in [`../server/README.md`](../server/README.md).
2. In this directory, install dependencies and start Vite:

   ```bash
   npm install
   cp .env.example .env
   npm run dev
   ```

3. Open <http://127.0.0.1:3010>.

`VITE_API_BASE_URL` points to the API and defaults to `http://127.0.0.1:5001/api/v1`. Set it in `.env` for another local or deployed API URL. Configure the backend's `CORS_ORIGINS` to allow the exact frontend origin (the Vite dev server uses port `3010`). For local development, use the same host (`127.0.0.1`) for frontend and API so browser session cookies work. Use HTTPS for deployed frontend and API URLs.

## API-backed content

The public profile, projects, skills, experience, published blog posts, and contact details are loaded from the API. The contact form submits messages to `POST /api/v1/contact`; loading and submission errors are shown in the UI.

The homepage presents three featured services, three featured skill groups, GitHub activity, and the three latest published posts. The public navigation includes Services and the projects showcase remains available under Experience/Projects. Visitors can switch between light and dark palettes; their choice is stored in the browser. Theme defaults are dark charcoal/electric blue, while an existing database theme remains unchanged until updated by the owner.

Visit `#admin/login` to sign in with the Super Admin created by the backend seeder. The admin panel includes website settings for logo, profile/photo, both color palettes, typography, page sections, navigation, footer, contact and SEO; blog publishing; and validated JSON editing for other content. Admin writes use the backend's HttpOnly session cookie and CSRF protection. There is no public registration or client-side password storage.

To create a production build, run `npm run build`; `npm run preview` serves that build locally. The backend has no public admin registration endpoint. Initialize its administrator and manage content using the server's documented admin API.
