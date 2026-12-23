# Transitle

Like [travle](https://travle.earth/), but for public transport. Made with Vite+React

![screenshot](screenshot.png)

Currently very WIP, more updates coming soon

## Repo structure

The repo has both the frontend and the backend in separate directories.

## Gameplay

You are given two random points of interest and have to find a route between them. This route can include walking and taking public transport. The website guides you through the process and has difficulty modes for more experienced players.

## Usage

### Frontend

1. Install dependencies `pnpm install`
2. Run dev server `pnpm run dev`

#### Deploying to Cloudflare workers

3. Build and check types `pnpm run build`
3. Lint `pnpm run lint`
4. Preview build `pnpm run preview`
5. Deploy to Cloudflare workers `pnpm run deploy`

### Backend

1. Install deps `pnpm install`
2. Run dev `pnpm run dev`

#### Production

1. Build docker image `docker build -t transitle-backend .`
2. Run docker image `docker run -d -p 3030:3030 --name transitle-backend-container transitle-backend`