# Add or change a project

One Markdown file is one project. You do not need to edit any page or component. The project list, the case study, the status table on the project list and the sitemap all update from the file.

## The seven steps

1. **Create or edit the Markdown.** Copy [`new-project-template.md`](new-project-template.md) to `src/content/projects/<slug>.md`. To change a project, open its existing file.
2. **Add screenshots** to `src/assets/projects/<slug>/`.
3. **Update the metadata and evidence.** Set `updatedAt` to today. For numbers, follow [`UPDATING_PROJECT_EVIDENCE.md`](UPDATING_PROJECT_EVIDENCE.md).
4. **Check it on your computer.** `npm run dev` shows the site at http://localhost:4321/Portfolio/, including drafts. `npm run verify` then runs everything GitHub will run.
5. **Commit and push** to `main`.
6. **GitHub Actions** validates the content, builds the site, tests it and deploys it. If any check fails, the live site stays as it was.
7. **Open the published page** at `https://ratthabhumi.github.io/Portfolio/projects/<slug>/` and look at it on a computer and a phone.

```sh
cp docs/new-project-template.md src/content/projects/my-tool.md
mkdir -p src/assets/projects/my-tool
npm run dev
npm run verify
git add src/content/projects/my-tool.md src/assets/projects/my-tool
git commit -m "Add My Tool"
git push
```

On GitHub, the Actions tab shows step 6 as it runs. You can also edit a file on github.com and commit there, and Actions does the same checks.

## Names

| What | Rule | Example |
| --- | --- | --- |
| Slug (the file name) | Lower case, words joined with `-`. It is the address, so keep it after publishing | `my-tool.md` |
| Screenshot folder | Same as the slug | `src/assets/projects/my-tool/` |
| Screenshot | Say what it shows, in lower case with `-` | `search-thai.png`, not `Screenshot (4).png` |
| Draft notes | Start the file name with `_` and the site ignores the file | `_ideas.md` |

## Fields

The build needs these: `title`, `tagline`, `summary`, `category`, `updatedAt`, the four status fields, `brief` (problem, built, contribution, result) and at least one entry in `limitations`.

Everything else is optional, and its part of the page is left out when it is missing. The template shows each one.

| Field | What it does |
| --- | --- |
| `published` | `false`, or leaving it out, keeps the page, its images and every link to it off the public site. The file itself is still readable in this public repository |
| `featured` | `true` adds a full-width band on the home page and the project list. Other projects get a shorter entry under More engineering work |
| `order` | Lower comes first |
| `tone`, `card` | Page colour and layout in the project list. Vary them so that two neighbours do not look alike. Every case study has the same order of sections |
| `visual`, `homeShows` | A diagram drawn for one project. Leave both out unless you build one in `src/components/visuals/` |
| `accessNote` | Say why the source is not public |
| `metrics`, `evidence` | Every entry needs a source, a date, a kind and a verification. See the evidence guide |

## Screenshots

- Use PNG for screens, between 1200 and 2000 pixels wide, and under 500 KB. The build makes smaller WebP copies for each screen size.
- Keep them in `src/assets`, not `public`. Files in `public` skip that step and reach visitors at full size.
- Crop to the part that proves the point. Text should be readable at half size.
- Use synthetic data. Look for names, email addresses, tokens, internal addresses, account details, browser tabs and notifications.
- Write `alt` for someone who cannot see the picture, and use `caption` to say why it matters.

## Status fields

They are four separate claims. A high one does not lift the others.

| Field | `yes` | `partly` | `no` |
| --- | --- | --- | --- |
| `implementationStatus` | The described features exist and run | Some of them run | A plan or design only |
| `testingStatus` | Recorded tests cover the main paths and pass | Some paths, or one or more failures | No recorded tests |
| `verificationStatus` | Used on real input by real users, with the result recorded | Used on some real input, or by one person | Only synthetic data |
| `productionReadiness` | Others depend on it, with monitoring, backups and support | Limited production use | Not built or approved for that |

## When the build stops

The message names the file, the field and the fix. These are real messages from this site:

| Message | Cause and fix |
| --- | --- |
| `projects → my-tool data does not match collection schema.`<br>`tagline: tagline is missing.` | A required field is not there. Add it |
| `implementationStatus: Unknown field "search and export."` | The note has a comma but no quotes, so YAML cut it in two. Put quotes around it |
| `updatedAt: Write the date as 2026-12-23, or 2026-12 if only the month is known` | The date is in another format |
| `testingStatus.level: level must be 'yes', 'partly' or 'no', in quotes` | Another word was used, or the quotes are missing |
| `Could not find requested image ../../assets/projects/my-tool/overview.png` | The file is not in the folder, or its name is spelled differently. Capital letters count |

Text that is cut short or an unknown field usually means a missing pair of quotes. Write `{ level: 'yes', note: 'Import, search and export.' }` with quotes around the note.

## Before you set `published: true`

- [ ] Every sentence is true today, and AI-written code is described as AI-written.
- [ ] Every number has a source, date and kind, and you have checked the source.
- [ ] Nothing comes from a private repository, an employer or a customer without permission. Restricted projects are not mentioned at all, not even in a draft, because the repository is public.
- [ ] No passwords, keys, email addresses, internal addresses or personal details are in the text or pictures.
- [ ] Synthetic data is called synthetic.
- [ ] A demo link says when the demo may be asleep or offline.
- [ ] The limitations include the one a careful reviewer would ask about.
- [ ] `npm run verify` passes.
- [ ] You looked at the page at phone and desktop width.

## Remove a project

Set `published: false` and push. The page and its links disappear on the next deploy. The file and its pictures stay in the public Git history, even if you delete them, so never commit something that has to stay private.

OCR_Center, EIMS, DeepTraffic and Chat_HAND also have a demonstration in the Proof Lab on the home page. It hides itself when its project is not published. A new project does not need one.
