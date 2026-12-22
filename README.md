# Engineering portfolio

Static portfolio of Ratthabhumi Peansukmanee. Astro and Markdown, tested and deployed by GitHub Actions to GitHub Pages. There is no backend and no client-side JavaScript.

Live site: https://ratthabhumi.github.io/Portfolio/

## Run it

Needs Node.js 22.23.4 or newer.

```sh
npm ci
npm run dev       # http://localhost:4321/Portfolio/
npx playwright install chromium   # once, for the tests
npm run verify    # type check, build, browser tests
```

If port 4321 already serves a preview, the tests reuse it. Stop it with `npx astro preview stop`.

## Change the content

| To change | Edit |
| --- | --- |
| A project | `src/content/projects/<name>.md` |
| About, experience, skills | `src/content/pages/about.md` |
| Profile links | `src/data/profile.ts` |
| CV | Add or replace `public/Ratthabhumi_Peansukmanee_CV.pdf`, keeping the name |
| Home page headline and skills | `src/pages/index.astro`. For the share image, edit `scripts/og-image.mjs` and run `npm run og` |
| Colours and type | The first 20 lines of `src/styles/global.css` |

### Add a project

Copy an existing file in `src/content/projects/`. Quote any text that contains a comma or colon. Its file name becomes the address. `src/content.config.ts` lists every field, and the build stops if one is missing or wrong. A new project appears on the projects page, in the sitemap and in the status table without other edits.

`stages` holds four separate claims. Each takes `yes`, `partly` or `no`, and a note that says why.

- **Implemented:** the code exists.
- **Tested:** automated or recorded tests cover it.
- **Verified:** someone used it on real input, and the result is recorded.
- **Production:** it is ready for other people to depend on.

`tone` sets the page colour. `visual` names a diagram in `src/components/visuals/`, and can be left out. Red appears only where work gets checked: in the diagrams, on `check: true` parts of an architecture and beside results.

The diagrams show recorded results. `src/data/ocr-scan.json` is OCR_Center output for a synthetic invoice, and `src/data/deeptraffic-week.json` is one week of the committed DeepTraffic predictions joined with the UCI counts (CC BY 4.0). Replace them with new output rather than editing the numbers.

The portrait is a real photo with its background removed. The illustrated character is used on About, Contact and the 404 page only.

Without the CV file, every link to it disappears and its download test is skipped.

## Before you publish

- The CV is public once pushed, and stays in the Git history after deletion.
- Do not add content from private repositories without a sanitized summary.
- The tests search the build for common secret formats. To also search for private project names, set `RESTRICTED_NAMES='first|second'` when you run them. They do not read text inside PDFs or images, so check those by eye.

## Deploy

1. In the repository, open Settings, Pages, and set Source to **GitHub Actions**. This is needed once.
2. Push or merge to `main`.

`.github/workflows/deploy.yml` runs `npm run verify` and deploys only if it passes. Pull requests are tested but not deployed.

For a custom domain, set `site` to the domain and `base` to `/` in `astro.config.mjs`, replace the `/Portfolio/` paths in `tests/` and `playwright.config.ts`, and set the domain in Settings, Pages.
