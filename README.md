# Portfolio

A static portfolio built with Astro. The hero is a typo-tolerant search over the page's own entries. Every row is rendered at build time, so the page works without JavaScript, and one small module filters the rows when scripts are on.

## Commands

- `npm run dev` starts the dev server.
- `npm run build` writes the static site to `dist/`.
- `npm test` runs the unit tests in `src/` with `node --test`. It names `src/` because the project submodules carry test files of their own.
- `npx astro check` type-checks the project.

## Content

Work entries live in `src/data/portfolio.ts`. Projects live in `projects/<slug>/portfolio.md` and are read at build time. The search rows, the Projects section and each project page all derive from those two sources, through `src/lib/entries.ts` and `src/lib/projects.ts`.

## Adding a project

A project is a folder `projects/<slug>/` with a `portfolio.md` at its root. The folder name is the slug, so the page lives at `/projects/<slug>/`.

Add the file to the project's own repo, then add that repo here as a submodule:

```sh
git submodule add https://github.com/<owner>/<repo> projects/<slug>
git commit -m "Add <title>"
git push
```

A project without a public repo can be a plain folder at the same path. Its page then omits the "built from commit" row and the "built from portfolio.md" line. Set `updated` in its front matter, or the page shows no date.

`portfolio.md` starts with front matter. The build rejects unknown keys, and a missing or misspelled field stops it with an error that names the file. The body is Markdown. Start it with `##` headings, because the page already has its own `h1`. Headings at that level become the "on this page" list.

| Field      | Required | Meaning                                                                  |
| ---------- | -------- | ------------------------------------------------------------------------ |
| `title`    | yes      | The project name.                                                        |
| `line`     | yes      | One sentence with no trailing period. Shown in search and in lists.      |
| `language` | yes      | Shown as the search tag and in the facts list.                           |
| `status`   | yes      | One of `active`, `in-progress`, `working`, `paused`, `finished`.       |
| `featured` | no       | `true` gives the project a card. Defaults to `false`.                  |
| `keywords` | yes      | A list of extra search terms.                                            |
| `source`   | no       | A URL. Adds a Source button and row.                                     |
| `updated`  | no       | Plain folders only. The day of the last real work, as `2026-11-02`.      |
| `numbers`  | no       | Up to three `value` and `caption` pairs for the band under the header.   |
| `summary`  | yes      | Two or three sentences. Used on the card and as the meta description.    |
| `cover`    | no       | `src` and `alt`. Shown on the card and under the project header.         |

`cover.src` is a path relative to `portfolio.md`, such as `./cover.png`. The build resizes it and converts it to WebP. A screenshot or a frame of a terminal recording at 1600px wide or more works best.

Quote a `value` that is a bare number, such as `"150"`, so YAML keeps it as text.

Featured projects come first, and each group is sorted by the "last updated" date, newest first. A submodule takes that date from its latest commit that changed anything besides `portfolio.md`, so deploys check out full history. It also shows the revision it is pinned at. A plain folder takes the date from `updated`, which you change by hand.

`.github/workflows/update-projects.yml` runs daily, and on demand. It runs `git submodule update --remote`. If a submodule moved, it commits "Update project submodules", pushes, and starts the deploy workflow. With no submodules, or nothing new, it does nothing.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages. Enable Pages with the GitHub Actions source in the repository settings first.

The site URL and base path default to `https://flame338.github.io` and `/portfolio`. Override them with the `SITE_URL` and `BASE_PATH` environment variables, for example when moving to a custom domain.
