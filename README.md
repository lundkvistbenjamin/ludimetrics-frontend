# Ludimetrics Frontend

**Live Demo:** https://ludimetrics.vercel.app

**Backend Repository:** https://github.com/lundkvistbenjamin/ludimetrics-backend

Ludimetrics is a Steam player activity dashboard for monitoring concurrent player statistics across popular Steam games. The application presents the latest Steam Top 100 player-count snapshot through a searchable leaderboard and provides individual game pages with historical player activity visualizations.

Built with Vue 3 and TypeScript, the frontend consumes data from the Ludimetrics REST API and presents stored player statistics through a responsive, component-based interface.

## Core Features

### Steam Player Leaderboard

The main dashboard displays the latest collected Steam Top 100 game statistics.

The leaderboard includes game names, rankings, Steam application IDs, current concurrent player counts, and peak player counts.

Users can search for games by name or application ID and examine player activity across the collected dataset.

### Player Activity Overview

The dashboard presents aggregated telemetry information, including the total number of active players across the collected games and information about the latest available snapshot.

This provides a quick overview of the player activity represented by the latest collection.

### Individual Game Detail Pages

Each game has a dedicated detail page accessible through its Steam application ID.

The detail page presents the selected game's player statistics and historical activity, allowing users to examine individual games beyond the main leaderboard.

### Historical Player Activity

Historical player-count data is retrieved from the backend API and displayed through a reusable SVG-based chart component.

The chart visualizes changes in concurrent player activity over time, providing a historical perspective on individual game populations.

### Component-Based Architecture

The frontend uses Vue 3 and TypeScript with Vue Router for client-side navigation.

The application is structured into separate views, reusable components, API functions, and shared TypeScript interfaces to keep presentation, data retrieval, and application logic organized.

### Backend API Integration

The frontend communicates with the Ludimetrics Flask backend through REST API endpoints.

The latest leaderboard snapshot and historical player-count records are loaded asynchronously from the backend.

The frontend does not communicate directly with Steam or Supabase. All data collection and database operations are handled by the backend infrastructure.

## Tech Stack

### Frontend

- Vue 3
- TypeScript
- HTML5
- CSS3
- Vite
- Vue Router

### Backend

- Flask
- Python
- REST API

### Database

- Supabase PostgreSQL

### Data Infrastructure

- Steam player statistics
- Automated Python ingestion pipeline
- GitHub Actions (scheduled data collection)

### Deployment

- Vercel

## Project Structure

```
.
├── public/
├── src/
│   ├── api/
│   │   └── api.ts
│   ├── assets/
│   │   ├── base.css
│   │   ├── logo.svg
│   │   └── main.css
│   ├── components/
│   │   └── GameHistoryChart.vue
│   ├── types/
│   │   └── types.ts
│   ├── views/
│   │   ├── GameDetailView.vue
│   │   └── LeaderboardView.vue
│   ├── App.vue
│   ├── main.ts
│   └── router.ts
├── .env.example
├── .gitignore
├── env.d.ts
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vercel.json
├── vite.config.ts
└── README.md
```

## Application Architecture

The frontend uses a lightweight client-side architecture with Vue 3 and Vue Router.

The main application views are:

```
LeaderboardView
      |
      v
GameDetailView
      |
      v
GameHistoryChart
```

The leaderboard view retrieves the latest stored player statistics and presents them in a searchable table.

Selecting a game navigates to its individual detail page, where historical player-count data is retrieved and displayed through the reusable chart component.

API communication and data mapping are centralized in the API module, while shared TypeScript interfaces define the structure of the application data.

## Backend Integration

The frontend communicates with the following backend endpoints:

### Latest Player Statistics

`GET /api/player-stats`

Retrieves the latest stored Steam Top 100 player-count snapshot.

### Historical Player Statistics

`GET /api/player-stats/history`

Retrieves historical player-count records for a selected game.

Example:

`/api/player-stats/history?app_id=730&limit=100`

The API base URL is configured through the `VITE_API_BASE_URL` environment variable.

For local development, the application defaults to:

`http://127.0.0.1:8000`

For production deployment, the environment variable is configured in Vercel:

`VITE_API_BASE_URL=https://ludimetrics-backend.vercel.app`

This keeps the frontend independent of the backend hosting environment and avoids hardcoding production API addresses into the application source.

## Performance & Reliability

The frontend is designed to remain lightweight through:

- Vue 3 component-based rendering
- TypeScript for application data structures
- Asynchronous REST API requests
- Reusable SVG-based chart visualizations
- Client-side routing through Vue Router
- Centralized API communication
- Production asset optimization through Vite

The frontend retrieves previously stored telemetry from the backend rather than initiating new Steam requests.

This keeps the user interface independent of the scheduled data collection process and avoids unnecessary external API requests during normal navigation.

## Data & Limitations

The leaderboard displays the latest available stored snapshot rather than continuously updated live Steam statistics.

Player counts can therefore differ from the current values displayed directly on Steam.

Historical charts depend on the availability of previously collected snapshots. Games without historical records cannot display a meaningful historical trend.

The leaderboard is based on the games included in the latest collected Top 100 snapshot. A game that no longer appears in the latest snapshot may not be available through the current leaderboard-based navigation.

The `peakPlayerCount` value represents the peak concurrent player count supplied by Steam, not necessarily an independently calculated all-time historical peak.

Ludimetrics is intended as a portfolio project demonstrating frontend development, REST API integration, data visualization, and historical data presentation.

## Security

The frontend does not contain Supabase credentials or directly access the database.

All database operations and Steam data collection are handled by the backend API.

The API base URL is configured through environment variables, allowing different configurations for local development and production deployment.

The application is publicly accessible and does not require user accounts or authentication.

## Local Development

Install the project dependencies:

```bash
npm install
```

Create a local `.env.local` file if you want to override the default backend URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Run the production build:

```bash
npm run build
```

The production build is generated in the `dist/` directory.

## Deployment

The frontend is designed for deployment through Vercel.

Configure the following environment variable in the Vercel project settings:

```env
VITE_API_BASE_URL=https://ludimetrics-backend.vercel.app
```

The project uses `vercel.json` to rewrite application routes to `index.html`, allowing Vue Router pages to work when accessed directly or refreshed.

## License

This project is licensed under the MIT License. See the **LICENSE** file for more information.
