# ExpiryWatch

A web app that tracks SSL certificates, domains, API keys and licenses so a team can renew them before they expire.

## Author

Rishabh Tiwari and Dins Patel

## Class

CS 5610 Web Development, Northeastern University, Fall 2026

[https://johnguerra.co/classes/webDevelopment_online_fall_2026/](https://johnguerra.co/classes/webDevelopment_online_fall_2026/)

## Project objective

Teams lose track of when their certificates, domains and API keys expire, and the first sign is often an outage or a locked account. ExpiryWatch keeps every expiring item in one place with its owner, environment and expiry date. A dashboard shows what has already expired and what expires within the next 30 days, so the right person can renew it in time.

## Short public and narrated video

[https://youtu.be/FMg15wDsADo](https://youtu.be/FMg15wDsADo)

## Project Presentation

[View Presentation Slides](https://docs.google.com/presentation/d/1EtRppe8j_aM4qtjBhFEPshy0fJoluo4Qk1irOFb2kuU/edit?usp=sharing)

## Live site

[https://expirywatch-zzyy.onrender.com/](https://expirywatch-zzyy.onrender.com/)

## Project Thumbnail

[View Project Thumbnail](https://raw.githubusercontent.com/rishabht877/expirywatch/main/docs/thumb.png)

## Screenshots

![ExpiryWatch dashboard](docs/screenshot.png)

The Assets page, with filters on top and a Mark as renewed button on every row:

![Assets page](docs/assets.png)

The Mark as renewed side panel, with today's date, a new expiry one year later and the user's name filled in:

![Mark as renewed panel](docs/mark-as-renewed.png)

On a phone, each table row becomes a card:

<img src="docs/mobile.png" alt="Assets page on a phone" width="320" />

## How to use the app

1. Log in with the demo account below, or register your own account.
2. Go to **Assets** and choose **Add asset** for each certificate, domain, API key or license, with its owner and expiry date.
3. Check the **Dashboard**. The cards count what is expired, expiring within 30 days or OK, and "Needs attention first" lists what to renew next.
4. Use the filters on the Assets page to find items by name, type, environment, owner or status.
5. When you renew something, press **Mark as renewed** on its row. This logs the renewal and moves the expiry date forward in one step.
6. See the full renewal history on the **Renewals** page, where you can also log, edit or delete a renewal by hand.

The same steps are shown in the "How to use this app" panel on the dashboard.

## What changed in this iteration

This version is a design, accessibility and usability pass over the earlier ExpiryWatch app.

- **Hierarchy of design.** Every page puts its h1 and main action (Add asset, Log renewal, Manage assets) at the top left. On the dashboard, the count cards and "Needs attention first" now come before the guide, and the guide can be hidden.
- **Alignment and spacing.** One spacing scale and one type scale, defined as CSS variables, are used on every page. Cards, form fields, tables and page margins line up, and every page works on phone widths.
- **Color palette.** A calm blue and gray palette suited to a monitoring tool. The same approve, cancel and danger button styles are used everywhere, and red, amber and green are kept for status only.
- **Typography.** Space Grotesk for headings and Inter for body text, in place of the browser defaults.
- **Keyboard and screen readers.** A skip link, visible focus on everything, accessible side panels that trap focus and close with Escape, live announcements, linked labels and errors, and a Show password button.
- **Semantic order.** Header, nav, main and footer landmarks, one h1 per page, headings in order, and a DOM order that matches what you see.
- **Usability fix.** The usability study found that participants were unsure how to record a renewal after creating an asset. The new **Mark as renewed** button on each asset row does it in one step.
- **Filters.** The Assets filters now wrap cleanly and every option and placeholder shows its full text.

Details for each of these are in [Design and accessibility](#design-and-accessibility).

## Features

- **Accounts.** Register and log in with email and password, handled by Passport with a local strategy. Passwords are hashed with bcryptjs, and sessions are stored in MongoDB. Registering logs you in right away.
- **Assets.** Create, view, edit and delete assets. Each asset has a name, a type (SSL certificate, domain, API key, license or other), an environment (production, staging or development), an owner, an expiry date and optional notes. You only ever see and change your own assets.
- **Search and filters.** Search assets by name and filter by type, environment, owner and status (expired, expiring within 30 days, or OK). Sort by expiry date, name or date added. Results are paginated.
- **Mark as renewed.** Each asset row has a "Mark as renewed" button. It logs the renewal and moves the asset's expiry date forward in one step, with sensible defaults (today, one year later, and your name). If the renewal is logged but the expiry date update fails, the panel says so and offers a Retry button.
- **Expiry dashboard.** Counts of expired, expiring and OK assets, plus a "Needs attention first" table of eight assets: the ones expiring soonest first, then the ones that expired most recently. Each row shows how many days are left or overdue. A short "How to use this app" guide sits below and can be hidden.
- **Renewals.** Log each renewal with the asset name, type, who renewed it, the renewal date and the new expiry date. Create, view, edit and delete renewals, search by asset name, and filter by type, the person who renewed it, and a date range. The list shows the newest renewals first and is paginated.
- **Seeded data.** Seed scripts create a demo account with 1,200 realistic sample assets, spread across expired, expiring soon and later dates, and 1,100 renewals of those assets over the last year by ten different people.

Status is always shown with a word and a symbol, not by color alone.

### Managing renewal history

- Navigate to the Renewals page to view previous renewal records.
- Search by asset name or filter by type, renewed by, and date range.
- Click "Log renewal" to record a new renewal.
- Enter the renewal details, new expiry date, and optional notes.
- Use Edit to update an existing renewal record.
- Use Delete to remove an incorrect renewal record.
- Reset filters to view all renewal records again.

## Design and accessibility

**Fonts.** Headings use Space Grotesk and body text uses Inter, both loaded from Google Fonts with `display=swap`. Each has a system font fallback, so text shows right away and the app still works offline. Font sizes come from one type scale defined as CSS variables in `frontend/src/index.css`.

**Colors.** The palette is defined as CSS variables in `frontend/src/index.css`, and every button in the app uses one of three roles:

- **Approve** (deep blue, `#1f4ea8`): the main action, such as Log in, Add asset, Save, Log renewal and Mark as renewed.
- **Cancel** (white with a gray border): secondary actions, such as Cancel, Close, Edit, Reset filters and Log out.
- **Danger** (crimson outline, `#9b1c48`): Delete.

Red, amber and green are kept for status only: Expired (`#b42318`), Expiring soon (`#8a4a00`) and OK (`#1b6b36`). A status is always shown with a word and a symbol too, never by color alone. All text and icon colors meet WCAG AA contrast against their backgrounds.

**Spacing and layout.** All margins, padding and gaps use one spacing scale of seven CSS variables. Every page puts its heading and main action at the top left. Tables turn into stacked cards on screens up to 1000px wide, and the filter controls wrap so every option shows its full text.

**Keyboard.** Everything works with the keyboard alone:

- The first Tab stop on every page is a "Skip to main content" link.
- Every interactive element has a visible focus outline.
- The add, edit, mark as renewed and log renewal panels are modal dialogs. Focus moves into the panel when it opens and Tab stays inside it. Escape, Cancel or Close shut it, and focus goes back to the button that opened it.
- After moving to a new page, focus goes to the page's heading.

**Semantic structure.** Each page has a header, a nav with an accessible name, a main area and a footer. There is one h1 per page and headings never skip a level. The DOM order matches the visual order. Tables have captions and column headers with `scope`. Every input has a linked label, and required fields say "(required)" and have `aria-required`. Error messages are linked to their fields with `aria-describedby`. The login and register forms use `autocomplete` and have a Show password button. Success messages, loading states and result counts are announced politely, and errors are announced right away with `role="alert"`.

### Accessibility test results

Lighthouse (Accessibility) scored 100 on the login, register, dashboard, assets and renewals pages. Lighthouse runs the axe-core engine, so no separate axe run was needed. Best Practices scored 96 on the login and register pages because the app checks for a logged in user on load, and the server correctly answers 401 when nobody is logged in. This is expected behavior, so it was left as it is.

![Lighthouse Accessibility score of 100 on the dashboard](docs/lighthouse.png)

The whole app was also tested with the keyboard alone: logging in, moving through the dashboard, filtering assets, adding, editing, marking as renewed and deleting an asset, logging a renewal, opening and closing every panel with Escape, and logging out.

## Usability study

Each team member ran a usability study with three participants. The main finding was that participants were unsure how to record a renewal after creating an asset, which led to the Mark as renewed button described above.

- [Usability study report: Rishabh Tiwari](https://drive.google.com/file/d/17KHo7dEqS76-6joECGKVNRUnYcUMGY_C/view?usp=sharing)

## Demo account

| Email                  | Password         |
| ---------------------- | ---------------- |
| `demo@expirywatch.dev` | `ExpiryDemo2026` |

This account is for the demo only. It is created by the seed scripts.

## Tech stack

- **Frontend:** React with hooks, react-router-dom, prop-types, built with Vite.
- **Backend:** Node.js, Express, the native MongoDB Node.js driver, Passport (local strategy), express-session, connect-mongo and bcryptjs.
- **Database:** MongoDB Atlas, with three collections: `users`, `assets` and `renewals` (sessions are stored in a fourth, `sessions`). Assets and renewals both support full create, read, update and delete.
- **Hosting:** Render.

The project does not use axios, Mongoose or the cors package. In development, Vite proxies `/api` requests to the backend. In production, Express serves the built frontend from `frontend/dist`, so the app and the API share one origin.

## Project structure

```text
expirywatch/
├── backend/
│   ├── auth/          Passport setup and the requireAuth middleware
│   ├── db/            MongoDB connection and index setup
│   ├── lib/           Validation, ObjectId parsing and pagination helpers
│   ├── routes/        auth.js, assets.js and renewals.js (/api/auth, /api/assets, /api/renewals)
│   ├── scripts/       seed.js, seed-renewals.js and check-db.js
│   ├── server.js      Express app
│   └── .env.example   Template for the environment variables
├── frontend/
│   ├── public/        favicon.svg
│   ├── src/
│   │   ├── components/  React components, each in its own .jsx file with its own CSS file and PropTypes
│   │   ├── context/     AuthContext and the useAuth hook
│   │   ├── pages/       Login, Register, Dashboard, Assets and Renewals pages
│   │   ├── api.js       The only module that calls the backend
│   │   ├── App.jsx      Routes
│   │   └── main.jsx     Entry point
│   ├── eslint.config.js  ESLint config for the frontend (JSX)
│   ├── index.html     Page title, meta description and Google Fonts links
│   └── vite.config.js
├── docs/              Screenshots, Lighthouse result, thumbnail and design document
├── eslint.config.js   ESLint config for the backend
├── .prettierrc.json   Prettier config shared by both folders
└── LICENSE
```

## Instructions to build and run

### Prerequisites

- Node.js 20.19 or higher
- A MongoDB Atlas database, with your IP address allowed in the Atlas network access list

### 1. Clone the repository

```bash
git clone https://github.com/rishabht877/expirywatch.git
cd expirywatch
```

### 2. Create the environment file

Copy the example file and fill in your own values:

```bash
cp backend/.env.example backend/.env
```

| Variable         | What it is for                                                       | Example placeholder                                   |
| ---------------- | -------------------------------------------------------------------- | ----------------------------------------------------- |
| `MONGODB_URI`    | Connection string for your MongoDB Atlas cluster                     | `mongodb+srv://<username>:<password>@<cluster-host>/` |
| `DB_NAME`        | Name of the database to use                                          | `expirywatch`                                         |
| `SESSION_SECRET` | Long random string used to sign session cookies                      | `<random-64-char-hex-string>`                         |
| `PORT`           | Port the backend listens on                                          | `3000`                                                |
| `DEMO_PASSWORD`  | Password the seed script gives the demo account (8 to 72 characters) | `<demo-password>`                                     |

One way to generate a session secret is `openssl rand -hex 32`. If your database password has special characters, URL encode it in `MONGODB_URI`.

You can check the connection with:

```bash
cd backend
npm run check-db
```

### 3. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Seed the database

Run these once, in this order, from the `backend` folder:

```bash
npm run seed
npm run seed:renewals
```

The first creates the demo account and 1,200 sample assets, along with the database indexes. The second adds 1,100 renewals of those assets. Each script checks first: if the demo account already has 1,000 or more assets (or renewals), it prints a message and adds nothing.

### 5. Run in development

Open two terminals.

```bash
# Terminal 1
cd backend
npm run dev
```

```bash
# Terminal 2
cd frontend
npm run dev
```

The backend runs on port 3000. Vite prints the frontend address, usually [http://localhost:5173](http://localhost:5173), and forwards every `/api` request to the backend.

### 6. Build and run in production

```bash
cd frontend
npm run build
cd ../backend
NODE_ENV=production npm start
```

Express then serves the app and the API together on `PORT`. In production the session cookie is marked secure, so logging in needs HTTPS. Render provides that.

### 7. Deploy on Render

Create a Web Service from this repository with these settings:

- **Build command:**
  ```bash
  cd frontend && npm install --include=dev && npm run build && cd ../backend && npm install
  ```
- **Start command:**
  ```bash
  cd backend && npm start
  ```
- **Environment variables:** `MONGODB_URI`, `DB_NAME`, `SESSION_SECRET` and `NODE_ENV=production`. Add `DEMO_PASSWORD` only if you run the seed script from Render. Render sets `PORT` itself.

`--include=dev` is needed because Vite is a dev dependency, and npm skips dev dependencies when `NODE_ENV` is `production`. In MongoDB Atlas, allow access from Render, for example with `0.0.0.0/0`.

### Linting and formatting

Both folders have the same scripts:

```bash
npm run lint
npm run format
```

ESLint (flat config) reports no errors in either folder, and all code is formatted with Prettier (`npx prettier --check .` passes).

## Design document

[Design document (PDF)](docs/design-doc-p3.pdf)

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
