# How This Website Was Built

This project is a single-package e-commerce storefront: a React + TypeScript frontend served by Vite, backed by a Node.js + Express API. The repo is structured as a lightweight full-stack app, but it is not a strict microservice architecture; it is more of a monolithic web app with a frontend shell and a backend route layer living in the same repository.

## 1. High-level architecture

- Frontend: React 19, TypeScript, Vite
- Routing: React Router
- State management: custom context provider (`StoreContext`) using React context + local state
- Styling: SCSS modules / global.scss with component-specific stylesheets
- UI motion: Framer Motion
- Icons: Lucide React
- Backend: Node.js + Express 5
- Auth: JWT + bcrypt + Google OAuth
- Database: MongoDB via Mongoose, with fallback mock data layer if MongoDB is unavailable
- API client: Axios with interceptor-based auth and response handling
- Deployment/runtime: local dev via concurrent Vite + Express, with Vite proxying `/api` to `localhost:3001`

This architecture is visible in the project config and top-level wiring:

- [package.json](package.json)
- [vite.config.ts](vite.config.ts)
- [src/App.tsx](src/App.tsx)
- [server.js](server.js)

## 2. Frontend stack

### 2.1 React + TypeScript + Vite

The client app is a modern SPA built with:

- React 19
- TypeScript
- Vite as the dev server and build tool
- `@vitejs/plugin-react` for React transformation

The app entrypoint and route structure are defined in [src/App.tsx](src/App.tsx). It uses `BrowserRouter`, wraps the app with `StoreProvider`, and defines the storefront pages and home route map.

### 2.2 Routing and page composition

Routing is implemented with `react-router-dom`:

- home page
- products listing
- login/signup
- wishlist, cart, profile, orders
- blog pages
- category pages
- comparison, FAQ, shipping/returns, privacy, terms, contact, about pages

The app is highly page-centric, with several reusable components assembled into route-level page layouts.

### 2.3 State management

This app does not use Redux or a query library. State is managed using a custom provider in [src/context/StoreContext.tsx](src/context/StoreContext.tsx).

Responsibilities of the store context include:

- authenticated user state
- cart state
- wishlist state
- compare list state
- dark mode toggle
- toast notifications
- login/register/logout actions
- add/remove/update cart actions
- toggle wishlist and compare

This is a classic React context pattern, appropriate for a medium-complexity storefront where global UI state is needed without introducing Redux.

### 2.4 API layer

The client-side API abstraction is in [src/services/api.ts](src/services/api.ts).

Key characteristics:

- Axios instance configured with `/api` base URL
- request interceptor attaches the JWT from `localStorage`
- response interceptor rejects HTML responses and redirects on 401 unauthorized
- domain-specific API objects: `authAPI`, `productsAPI`, `userAPI`, `ordersAPI`, `blogAPI`, `categoriesAPI`

This keeps data access centralized and makes the frontend easier to evolve.

### 2.5 Authentication flow

Auth is split across a few service files:

- [src/services/api.ts](src/services/api.ts)
- [src/services/googleAuth.ts](src/services/googleAuth.ts)
- [src/services/supabase.ts](src/services/supabase.ts)

The project uses:

- JWT tokens stored in `localStorage`
- backend route-based auth for email/password login/register
- Google OAuth via Google Identity / OAuth token client
- user object persisted in `localStorage` for app-level session continuity

There is also a Supabase client initialized in [src/services/supabase.ts](src/services/supabase.ts), but the implementation is mostly a mock/fallback wrapper and not the primary store auth system. This suggests the project originally targeted Supabase auth but then transitioned to a custom JWT-based flow.

### 2.6 Styling and UI

The frontend styling is built with SCSS and a large set of component-specific stylesheets under [src/styles](src/styles).

Examples:

- [src/styles/main.scss](src/styles/main.scss)
- [src/styles/Navbar.scss](src/styles/Navbar.scss)
- [src/styles/ProductCard.scss](src/styles/ProductCard.scss)
- [src/styles/CartDrawer.scss](src/styles/CartDrawer.scss)

The frontend uses:

- Sass for theme and component styling
- `framer-motion` for motion effects
- `lucide-react` for UI icons

This is a typical storefront UI stack: rich component composition, SCSS styling, and lightweight animation without a full design system.

### 2.7 Component architecture

The storefront is composed of reusable view components, such as:

- [src/components/Navbar.tsx](src/components/Navbar.tsx)
- [src/components/Hero.tsx](src/components/Hero.tsx)
- [src/components/FeaturedProducts.tsx](src/components/FeaturedProducts.tsx)
- [src/components/Categories.tsx](src/components/Categories.tsx)
- [src/components/ProductCard.tsx](src/components/ProductCard.tsx)
- [src/components/CartDrawer.tsx](src/components/CartDrawer.tsx)
- [src/components/WhatsAppChatbot.tsx](src/components/WhatsAppChatbot.tsx)
- [src/components/Recommendations.tsx](src/components/Recommendations.tsx)

This is a component-driven commerce app, not a CMS-driven or headless storefront framework.

## 3. Backend stack

### 3.1 Node.js + Express

The API server is implemented in [server.js](server.js) and uses:

- Express 5
- CORS
- JSON body parsing
- static file serving for `dist` output

It exposes route groups for:

- `/api/auth`
- `/api/products`
- `/api/categories`
- `/api/user`
- `/api/blogs`

The server also serves a health/root endpoint that reports API status and available endpoints.

### 3.2 Authentication backend

The backend implements:

- password registration with `bcryptjs`
- password login with `bcrypt.compare`
- JWT issuance using `jsonwebtoken`
- middleware `authenticateToken` for protecting user routes
- Google OAuth flow using `google-auth-library`

The JWT secret defaults to a local value (`process.env.JWT_SECRET || 'your-secret-key'`), which is acceptable for a quick prototype but not production-safe without a proper secret management strategy.

### 3.3 Data model and persistence

The server includes Mongoose schemas for:

- User
- Product
- Order
- Blog

These are defined in [server.js](server.js).

However, there is an important design detail: the app attempts to connect to MongoDB using `mongoose.connect(...)` but if that fails, it gracefully falls back to mock objects and in-memory collections.

That means the application is designed to work in both of these modes:

1. Real DB mode
   - uses MongoDB and Mongoose models
   - uses persistent storage

2. Mock mode
   - uses arrays and helper classes like `MockProduct`, `MockBlog`, and `MockUser`
   - allows the app to run without a database service

This is a pragmatic development pattern, but it also means the codebase has a hybrid persistence model and a fair amount of conditional logic.

### 3.4 Product and blog catalogs

The mock data arrays in [server.js](server.js) include:

- product catalog with categories like smartphones, laptops, gaming, audio, wearables, cameras, TVs, etc.
- blog posts with slugs, featured flags, tags, category classification, and read counts

This gives the storefront content without needing a database migration, seed script, or admin CMS.

### 3.5 API behavior specifics

The server implements the expected commerce endpoints:

- list products with pagination and filter params
- get product by ID
- get categories
- fetch cart, wishlist, profile, orders
- add/update/remove cart items
- add/remove wishlist items
- create orders
- fetch blogs and single blog by slug

This is a fairly complete e-commerce API for a prototype app.

## 4. Data flow

A typical user session works like this:

1. User lands on the React SPA
2. App loads routes and renders pages
3. Frontend calls `/api` endpoints through Axios
4. Vite dev server proxies `/api` to the Express backend on port 3001
5. Backend authenticates requests or returns catalog data
6. UI state is updated via `StoreContext`
7. Local storage stores the JWT and user object for persistence between refreshes

This approach makes the app easy to run locally with a single command while still allowing a real API layer.

## 5. Dev workflow

The top-level script in [package.json](package.json) uses `concurrently` to run both the API and the Vite app together:

- `npm run dev` -> runs `npm run server` + `vite`
- `npm run build` -> TypeScript compile + Vite production build

The Vite config proxies `/api` to the backend, which is critical for local development because the frontend runs on port 5173 while the API runs on 3001.

See [vite.config.ts](vite.config.ts):

- `/api` -> `http://localhost:3001`

## 6. Tech decisions and trade-offs

### Strengths

- Fast to build and iterate
- Good local developer ergonomics
- Clear split between UI and API layer
- Single repo is convenient for demos and prototypes
- Mongoose + MongoDB path is ready for a real persistence backend
- Mock fallback makes the app resilient in local development

### Trade-offs / weaknesses

- Not a production-grade auth architecture yet; JWT secret and localStorage-based token storage are basic patterns
- MongoDB + mock fallback means persistence logic is semi-duplicated and can drift
- The app mixes mock and production logic in one file, which is not ideal for maintainability
- Frontend and backend are coupled in one codebase without proper service boundaries
- There is no formal testing layer or CI pipeline evident in the repo
- No real database migrations or seed tooling are present
- Google auth and Supabase usage indicate an evolved app that has multiple authentication strategies in flight

## 7. What this project is best described as

This is best understood as a prototype or MVP e-commerce platform built with a modern frontend stack and a serviceable Express backend, with a real database path available but not yet fully normalized into production-ready architecture.

It feels closer to a rapid-market-entry storefront than a hardened enterprise commerce system.

## 8. Architectural summary

If I had to summarize the stack in one sentence:

This website is a React + TypeScript storefront running on Vite, powered by a Node.js + Express API, with JWT-based auth, Google OAuth, MongoDB-ready schemas, and a mock-data fallback layer so it can run even when no database is configured.

## 9. Recommended next-step architecture if this were to go production

For a production-grade evolution, I would recommend:

- separate frontend and backend repos or clear service boundaries
- PostgreSQL or MongoDB with strict schema validation and migrations
- Redis for sessions / cart caching if needed
- proper secret management (`process.env`/Vault/KMS)
- refresh-token rotation and secure cookie auth instead of localStorage JWTs
- real validation layer (Zod or Joi)
- database seeding, migration tooling, and test coverage
- CI/CD pipeline and deployment automation
- SSR or edge rendering only if SEO / marketing pages require it

That would turn this project from a demo-friendly storefront into a robust commerce application.
