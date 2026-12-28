# portfolio

Personal portfolio site — Roman-themed, React + Vite with a three.js project map, served via nginx in Docker.

## Prerequisites

- Node 20+ (for local dev)
- Docker (optional, for local image testing)

## Local dev

```bash
npm install
npm run dev
# → http://localhost:5173
```

## Customize before deploying

1. **Content** — the intro text and skills are in `src/App.jsx`, experience is in
   `src/experience.js`, and the contact links are in `src/Journey.jsx`.

   Projects live in **`src/projects.js`**. Each one names its building (`piece`, built in
   `src/map/pieces.js`) and where it stands on the map (`at`). Roads are `ROUTES` in
   `src/map/geography.js`.

2. **`src/App.module.css`** — tweak spacing or colors here if needed

3. **`index.html`** — update `<title>` and `<meta name="description">`

4. **Photo** — replace `public/headshot.jpeg`. Any size works; it gets cropped to 3:4.

5. **Resume** — drop `resume.pdf` into `public/`

6. **Domain** — update footer text and `index.html` meta

## Deployment

Deploys are automated via GitHub Actions (`.github/workflows/release.yml`). Every push
(or merged PR) to `main` triggers a release:

1. The next patch version is computed from existing git tags
   (`vX.Y.Z` → `vX.Y.(Z+1)`, starting at `v0.0.1`) and pushed as a new tag.
2. The Docker image is built and pushed to GHCR as both:
   - `ghcr.io/noah-dimitriadis/portfolio-site:vX.Y.Z`
   - `ghcr.io/noah-dimitriadis/portfolio-site:latest`

The site runs on a k3s cluster that pulls from GHCR via an existing `imagePullSecret`.
Kubernetes doesn't auto-redeploy on a new `:latest` push, so after the workflow finishes
roll out the new image manually:

```bash
kubectl rollout restart deployment/<deployment-name>
```

Bumping minor/major versions (instead of the automatic patch bump) is done by pushing a
tag yourself before merging, e.g. `git tag v1.3.0 && git push origin v1.3.0` — the next
automatic release will then bump patch from that tag.

## Local image build (optional)

To build and run the image locally without going through CI:

```bash
docker build -t portfolio .
docker run -d --name portfolio --restart unless-stopped -p 3010:80 portfolio
# → http://localhost:3010
```

## File structure

```
portfolio/
├── .github/
│   └── workflows/
│       ├── lint.yml     ← lints/formats PRs into main
│       └── release.yml  ← auto-tags + builds/pushes image on push to main
├── public/
│   ├── photo.jpg       ← your photo (add this)
│   └── resume.pdf      ← your resume (add this)
├── src/
│   ├── App.jsx         ← nav, intro and skills
│   ├── projects.js     ← project content and map positions
│   ├── map/            ← the 3D world; the camera follows the page (STOPS in World.jsx)
│   ├── Journey.jsx     ← everything over the map: projects, experience, contact
│   ├── experience.js   ← experience content
│   ├── Thunder.jsx     ← lightning over the intro (click the sky)
│   ├── usePageTravel.js← section jumps, and the glide from the intro to the map
│   ├── App.module.css  ← all styles
│   ├── index.css       ← global resets + colour and type vars
│   └── main.jsx        ← entry point
├── Dockerfile
├── nginx.conf
├── vite.config.js
└── package.json

```
