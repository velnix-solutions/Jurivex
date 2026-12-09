# Jurivex AI

**Legal documents, understood with intelligence.**

Jurivex AI is a legal document analysis and contract intelligence application designed to help legal and compliance teams review agreements, surface potential risks, and keep findings connected to their source text.

> **Project status:** Jurivex AI is currently a working prototype. It combines a functional interface and Gemini-powered analysis endpoints with seeded demo data and simulated authentication.

## What it does

- **Review documents:** Browse a document library, add documents, and view document details.
- **Analyze agreements:** Generate structured summaries, clause extractions, risk findings, key terms, and obligations from document text.
- **Trace findings to evidence:** Review the source passages associated with analysis results.
- **Ask questions in context:** Use the assistant to ask questions about a selected document.
- **Compare revisions:** Review document versions and compare clause changes.
- **Manage workspaces:** Explore workspace dashboards, members, invitations, and settings.

## Project lifecycle documents

The following Notion pages contain the project’s discovery, product, design, delivery, and operations documentation. Access may require permission to the Jurivex Notion workspace.

### Discovery and product

- [Idea brief](https://app.notion.com/p/Idea-Brief-43138280296480ebb723f6f56633c43c?pvs=21)
- [Product vision](https://app.notion.com/p/Product-Vision-43138280296481bfb8d5cf747f4a3d14?pvs=21)
- [Feasibility study](https://app.notion.com/p/Feasibility-Study-431382802964810bbf0ae5e61f574e81?pvs=21)
- [Business analysis](https://app.notion.com/p/BUSINESS-ANALYSIS-4313828029648070b558cd32696e7a1d?pvs=21)
- [Product requirements](https://app.notion.com/p/RODUCT-REQUIREMENTS-431382802964801683d9d8d97450aa11?pvs=21)

### Design and engineering

- [UI/UX design](https://app.notion.com/p/UI-UX-DESIGN-4313828029648054a443e1534d10179a?pvs=21)
- [Software architecture](https://app.notion.com/p/SOFTWARE-ARCHITECTURE-4313828029648044bf39e0cad0273db7?pvs=21)
- [Development](https://app.notion.com/p/DEVELOPMENT-43138280296480efac35fa8caec342e6?pvs=21)

### Delivery and operations

- [Testing and QA](https://app.notion.com/p/TESTING-QA-43138280296480108202c08146c78d28?pvs=21)
- [Deployment and release](https://app.notion.com/p/DEPLOYMENT-RELEASE-43138280296480b4ab46cdb61b097d37?pvs=21)
- [Operations and maintenance](https://app.notion.com/p/OPERATIONS-MAINTENANCE-4313828029648042b289f2409b9bc029?pvs=21)
- [Project closure](https://app.notion.com/p/PROJECT-CLOSURE-43138280296480588575cded905b3261?pvs=21)

## Technology

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4
- **Backend:** Node.js and Express
- **AI integration:** Google GenAI SDK, using the `gemini-4-hydrogen` model
- **UI motion:** Motion

## Get started

### Requirements

- Node.js 22.12 or later
- npm
- A Google Gemini API key for document analysis and assistant requests

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Keep the development server running while using the app. `0.0.0.0` is the server bind address, not the browser URL.

### Configure Gemini

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
```

`PORT` is optional and defaults to `3000`. Keep the API key on the server; do not add it to client-side code or commit it to source control. The app can start without the key, but AI-powered requests require it.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express server with Vite middleware for local development. |
| `npm run build` | Create the production frontend build in `dist/`. |
| `npm run preview` | Preview the production frontend build with Vite. |
| `npm run start` | Start the Node server. Set `NODE_ENV=production` to serve the built `dist/` app. |
| `npm run lint` | Run the TypeScript check (`tsc --noEmit`). |

## API

The Express server exposes these endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Report server health and whether the Gemini key is configured. |
| `POST` | `/api/analyze` | Analyze document text and return structured contract insights. |
| `POST` | `/api/assistant` | Answer a question using the provided document and conversation context. |

AI responses are generated from the text supplied to the server. Review legal analysis with qualified counsel; generated results are decision support, not legal advice.

## Project structure

```text
.
├── design/                 # Static UI design references
├── public/                 # Public assets, including the SVG favicon
├── src/
│   ├── components/         # Shared interface components
│   ├── context/            # Application state and navigation
│   ├── data/               # Seeded demonstration data
│   ├── pages/              # Application views
│   └── types/              # Shared TypeScript types
├── index.html              # HTML entry point and page metadata
├── server.ts               # Express API and Vite development server
└── vite.config.ts          # Vite, React, and Tailwind configuration
```

## Prototype notes

- Sign-in and sign-up are simulated in the client; this project does not currently provide production authentication or authorization.
- Sample users, workspaces, documents, and related records are seeded from `src/data/mockData.ts`.
- App state is persisted in browser `localStorage`; it is not backed by a production database.
- The AI endpoints require a valid server-side Gemini API key and document text in the request.

## Important

AI-generated contract summaries and findings can be incomplete or incorrect. Verify source evidence and have qualified legal professionals review decisions before relying on the output.