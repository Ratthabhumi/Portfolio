# Engineering portfolio

Static portfolio of Ratthabhumi Peansukmanee. Astro and Markdown, tested and deployed by GitHub Actions to GitHub Pages. There is no backend, database or CMS.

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
| About | `src/content/pages/about.md` |
| Experience and education | `src/data/experience.ts`, shown on the home page and About |
| Skills | `src/data/skills.ts` |
| Profile links | `src/data/profile.ts` |
| CV | Add or replace `public/Ratthabhumi_Peansukmanee_CV.pdf`, keeping the name |
| Home page headline and focus areas | `src/pages/index.astro`. For the share image, edit `scripts/og-image.mjs` and run `npm run og` |
| Share image of a case study | `crops` in `scripts/og-image.mjs`, then `npm run og`. A project without one uses the default image |
| Colours and type | The first 20 lines of `src/styles/global.css` |
| The design itself | Read `.interface-design/system.md` first. [UI skills](docs/UI_SKILLS.md) lists the Claude Code skills set up for this |

### Add or update a project

One Markdown file is one project. Copy the template, fill it in and push:

```sh
cp docs/new-project-template.md src/content/projects/my-tool.md
npm run dev      # shows drafts too
npm run verify   # the same checks GitHub runs
```

1. Create or edit the Markdown file.
2. Add screenshots to `src/assets/projects/<slug>/`.
3. Update the metadata and evidence.
4. Run `npm run verify`.
5. Commit and push to `main`.
6. GitHub Actions validates, builds, tests and deploys.
7. Open the published page and check it.

The site shows a project only when it has `published: true`. A missing field, an unknown field or a missing image stops the build, and the live site stays as it was.

- [Add a project](docs/ADDING_A_PROJECT.md): fields, names, screenshots, status levels, error messages and the publication checklist.
- [Update evidence](docs/UPDATING_PROJECT_EVIDENCE.md): what each number must carry, and when an old result may stay.

## How it is built

| Part | Where |
| --- | --- |
| Rules for project files | `src/content/schema.ts` |
| Case study and project list | `src/pages/projects/`, from components such as `ProjectHero`, `ProjectCard` and `EvidencePanel` |
| Diagrams of recorded results | `src/components/visuals/` |
| The Proof Lab | `src/components/lab/`, `src/scripts/lab.ts` and recorded data in `src/data/lab/` |
| Skill search on the home page | `src/scripts/skills.ts` |
| "Check this page" on the home page | `src/scripts/check-page.ts` |

The only JavaScript is on the home page. It makes no requests, stores nothing, and the page can be read without it. Red marks only the points where work gets checked.

The portrait is a real photo with its background removed. It appears once, on the home page. The illustrated character appears next to the contact links and on the 404 page.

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
