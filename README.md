# React + TypeScript + Vite

**Live demo:** https://inventorypro-seven.vercel.app/

## Architecture

- **Frontend** — Vite + React + TypeScript (this root project), deployed on Vercel.
- **Backend** — Express + Prisma in [`server/`](./server), a separate deploy, on Render.
- **Database** — Postgres, hosted on [Neon](https://neon.tech).

## Local development

Two servers, run in separate terminals:

```bash
# Backend (http://localhost:4000)
cd server
cp .env.example .env      # fill in DATABASE_URL with a Postgres connection string
npm install
npx prisma migrate dev
npm run seed
npm run dev

# Frontend (http://localhost:5173)
cp .env.example .env       # defaults to http://localhost:4000/api, adjust if needed
npm install
npm run dev
```

## Deploying

**Database (Neon)**
1. Create a project at [neon.tech](https://neon.tech) and copy its Postgres connection string.

**Backend (Render)**
1. New → Blueprint, point it at this repo — Render reads [`render.yaml`](./render.yaml) and configures the `server/` service automatically (root directory, build/start commands).
2. Set the `DATABASE_URL` env var to the Neon connection string, and `CORS_ORIGIN` to your Vercel frontend URL (e.g. `https://inventorypro-seven.vercel.app`).
3. On first deploy, `npm run start` runs `prisma migrate deploy` automatically. Run `npm run seed` once from your machine against the same `DATABASE_URL` to populate demo data.

**Frontend (Vercel)**
1. Set the `VITE_API_URL` env var (Production) to `https://<your-render-service>.onrender.com/api`.
2. Redeploy — Vite bakes env vars in at build time, so a plain env var change needs a new build to take effect.

---

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
