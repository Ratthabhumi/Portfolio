# UI skills for future design work

Five Claude Code skills help with changes to this site, and one of them brings seven helpers. They are instructions for Claude, not code: nothing from them is in the built site, and they add no dependency to `package.json`.

The design itself is recorded in [`.interface-design/system.md`](../.interface-design/system.md). **That file wins whenever a skill disagrees with it.**

## Which one to use

Use one at a time, in this order. Skip the steps you do not need.

| Step | Skill | Ask it for | What it does |
| --- | --- | --- | --- |
| 1. Rules | `interface-design` | "Read the design system, then plan this change" | Keeps new parts consistent with `system.md` |
| 2. Audit | `better-interface` | "Audit the project list page" | Ranked report. Does not edit. Loads the seven helpers itself |
| 3. Polish | `baseline-ui` | "/baseline-ui src/components/ProjectCard.astro" | Lists problems in spacing, type and hierarchy, with fixes |
| 4. Transitions | `transitions-dev` | "Review where a transition would help" | Ready CSS for a state change |
| 5. Motion | `improve-animations` | "Quick audit of the animations" | Writes plans to `plans/`. Does not edit source |

After any change: `npm run verify`, then look at it at 320, 768 and 1440px. Update `system.md` if a rule changed.

The helpers are `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui` and `better-motion`. Each covers one area of the audit. You can also ask for one directly, such as "use better-writing on the contact page".

## Where their advice does not fit this site

| Skill | Its advice | Here |
| --- | --- | --- |
| `baseline-ui` | Use Tailwind, `motion/react`, `cn` and Base UI | Plain CSS and native elements. Add none of them |
| `baseline-ui` | Never change letter spacing or add an easing curve | `.display` and the one curve in `system.md` are deliberate |
| `interface-design` | Made for dashboards and apps, not marketing sites | Use it to keep the system consistent, not to choose a new direction |
| `interface-design` | Soft shadows, a radius scale, quiet borders, press scaling | Square, flat, with strong lines. No shadows |
| `transitions-dev` | Install all of `_root.css` | Copy only the variables of the one transition used, and keep its comment |
| `transitions-dev` | Bounce, blur, shake, tilt | Not in this design. Prefer the plainest option, or none |
| `better-ui` | Layered shadows, 1px image outlines, nested radii | Square and flat. No shadows |
| `better-motion` | Press scaling, blur, staggered entrances, 150 to 450ms | Motion is rare, and hover is instant. Its reduced-motion rules do apply |
| `better-colors` | Rename tokens by role, build ramps of 11 or 12 steps | Tones already do this job. Keep the names. Its contrast rules do apply |
| `better-typography` | Font smoothing, a small fixed type scale | Sizes are fluid on purpose. Change them only for a fault you can show |
| `improve-animations` | Stagger and "missed opportunities" | Optional. Motion here is rare on purpose |

## Known gaps

- `improve-animations execute <plan>` checks its result against `review-animations`, which is not installed. Audits and plans work. Carry out a plan by asking for it directly.

## What is installed

Installed on 2026-12-23 for this project only, in `.claude/skills/`, with `skills` 1.12.2 (MIT, by Vercel Labs). [`skills-lock.json`](../skills-lock.json) records the exact commit and a hash of each.

| Skill | Source | Commit | License | In this repository |
| --- | --- | --- | --- | --- |
| `better-interface` and its seven helpers | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | `2c72762` | MIT | Yes |
| `interface-design` | [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | `2f9be32` | MIT | Yes |
| `baseline-ui` | [ibelick/skills](https://github.com/ibelick/skills) | `301548b` | MIT | Yes |
| `improve-animations` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | `82d613b` | MIT | Yes |
| `transitions-dev` | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | `8c8f245` | [Its own](https://github.com/Jakubantalik/transitions.dev/blob/main/LICENSE) | **No, install it yourself** |

The MIT notices are in `.claude/skills/THIRD-PARTY-LICENSES.txt`.

The Transitions.dev license allows use and changes in any project, but not publishing the collection as a competing library. This repository is public and the skill is the whole free collection, so it stays out of Git. A transition used in the site itself is allowed.

### Install `transitions-dev` on a new computer

Run this in the project folder. Git ignores the result.

```sh
npx skills@1.12.2 add "Jakubantalik/transitions.dev#8c8f245403616eea5196c07d62f91f67522d5efd" --skill transitions-dev -a claude-code --copy -y
```

The installer sends anonymous usage data unless `DISABLE_TELEMETRY=1` is set. In PowerShell, run `$env:DISABLE_TELEMETRY=1` first.

Then start Claude Code in this folder and type `/`. All five names should appear, with the seven helpers.

### Update a skill

The versions are fixed on purpose. Update `better-interface` and its helpers together. To update one, read what changed in its repository, then run the same command with the new commit, and check `git diff`. Treat a new version as untrusted until you have read it.

## Review record

Read before installing, at the commits above:

- All twelve contain only Markdown, plus one CSS file (`transitions-dev`) and small YAML labels. There are no scripts, hooks or tool permissions.
- None asks for credentials, sends data or runs an installer. No hidden characters were found.
- The installed files are identical to the reviewed ones.
- Claude Code 2.1.356 lists all twelve when started in this folder.

The skills have not been used on a real change to this site yet, so the quality of their advice here is untested.
