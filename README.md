# Transitle

Like travle, but for public transport. Made with Vite+React

Very WIP

## Repo structure

The repo has both the frontend and the backend in separate directories.

## Gameplay

You are given two random points of interest and have to find a route between them. This route can include walking and taking public transport. The website guides you through the process and has difficulty modes for more experienced players.

## Usage

### Frontend

1. `pnpm install`
2. `pnpm run dev`

#### Deploying to Cloudflare workers

3. `pnpm run build`
4. `pnpm run preview`
5. `pnpm run deploy`

### Backend

1. Install deps `pnpm install`
2. Run dev `pnpm run dev`

#### Production

1. Build `docker build -t transitle-backend .`
2. Run `docker run -d -p 3030:3030 --name transitle-backend-container transitle-backend`