# Josh Catala Portfolio

This is a standard static web application built with HTML, CSS, and JavaScript. It does not require React, Vite, Node.js, or a build step.

## Run locally

Open `index.html` in a browser, or serve the folder with any static web server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Structure

- `index.html` — application entry point
- `styles.css` — layout, responsive styles, theme styles, and animations
- `script.js` — hash-based routing, GitHub repository loading, page rendering, forms, theme toggle, and image modal
- `public/images/` — internship screenshots
- `public/resume.pdf` — downloadable resume

The hash-based routes (`#/projects`, `#/about`, `#/contact`, and `#/internship`) keep navigation compatible with GitHub Pages, which does not require server-side route rewrites.

The Projects page loads public repositories from `https://api.github.com/users/josh-catala/repos`. Forked and archived repositories are excluded. Projects without public repositories can be added to the `manualProjects` array in `script.js`, and repository-specific overrides can be added to `repositoryOverrides`.
