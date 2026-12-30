# Design system: engineering portfolio

Read this before changing how the site looks. It was written at commit `eaf4f41` (2026-12-23) and updated on 2026-12-30. The code is the source: `src/styles/global.css`, with fonts in `astro.config.mjs`. If the two disagree, trust the code and correct this file in the same commit.

Nothing here is a proposal unless it is marked **Proposed**.

## Direction

- **Who it is for:** a recruiter who has two or three minutes, then an engineer who checks the claims.
- **Idea:** "I build systems. I prove they work." Every visual device points at evidence.
- **Feel:** a printed technical poster. Flat royal blue, very large condensed type, square corners, open space.
- **Signature:** red marks the point where work gets checked, and nothing else. The home page tells visitors this, so using red as decoration makes the page untrue.
- **Not this:** gradients as decoration, glass effects, drop shadows, rounded cards, rows of identical cards, invented numbers.

## Stack

Astro 7, TypeScript and one global stylesheet with CSS custom properties. There is no Tailwind, React, component library or animation library, and none is needed. Class names are short and semantic (`.feature`, `.proof`, `.gate`). JavaScript runs only on the home page (`lab.ts`, `skills.ts` and `check-page.ts` in `src/scripts/`), and the page can be read without it.

## Color

### Base tokens (`:root`)

| Token | Value | Use |
| --- | --- | --- |
| `--royal` | `#1f3fe0` | Main brand color: hero, contact band, links on light tones |
| `--royal-deep` | `#1730b4` | Panels on royal, links on sky |
| `--ink` | `#0a1230` | Text on light tones, footer, the dark tone |
| `--mist` | `#e8edfb` | Pale lavender ground and panels |
| `--sky` | `#c6d3ff` | Stronger lavender ground |
| `--red` | `#d92d1a` | Checks only |

### Tones

A `tone-*` class sets the ground and everything on it. Inside a tone, use the role tokens, not the base ones.

| Role | white (default) | mist | sky | ink | royal |
| --- | --- | --- | --- | --- | --- |
| `--bg` ground | `#fff` | `--mist` | `--sky` | `--ink` | `--royal` |
| `--fg` text | `--ink` | `--ink` | `--ink` | `#fff` | `#fff` |
| `--soft` secondary text | `#465078` | `#465078` | `#2f3a66` | `#b9c3ea` | `#dbe2ff` |
| `--rule` lines | `#cfd6ee` | `#bcc7e8` | `#97aaf0` | `#33406f` | `#6f86f2` |
| `--link` | `--royal` | `--royal` | `--royal-deep` | `#b3c3ff` | `#fff` |
| `--panel` | `--mist` | `#fff` | `#fff` | `#16204a` | `--royal-deep` |
| `--hot` check, as text | `--red` | `--red` | `#b92210` | `#ff6350` | `#fff` |

Contrast on the ground, calculated from these values (WCAG AA asks for 4.5 for normal text, 3 for large text):

| Pair | white | mist | sky | ink | royal |
| --- | --- | --- | --- | --- | --- |
| `--fg` | 18.4 | 15.7 | 12.4 | 18.4 | 7.4 |
| `--soft` | 7.8 | 6.7 | 7.4 | 10.6 | 5.7 |
| `--link` | 7.4 | 6.3 | 6.7 | 10.7 | 7.4 |
| `--hot` | 4.8 | **4.1** | **4.3** | 6.3 | 7.4 |

`--hot` on a mist or sky ground is for large text only. For normal text, put it on `--panel`. White on `--red` is 4.8.

Projects have their own tone: OCR_Center mist, EIMS sky, DeepTraffic white, Chat_HAND ink, Bitlocker_Check mist. The Proof Lab takes the tone of the chosen project, and its `--act` token (`--royal`, or white on ink) colors the active controls.

Meaning never rests on color alone. A status also has a word and an icon (`Level.astro`), and a skipped record also has a diagonal line.

## Type

| Role | Font | Setting |
| --- | --- | --- |
| Display | Archivo, one file fixed at weight 800, width 78 (`--font-display`, used as `--display`) | `.display`: `clamp(2.4rem, 1.4rem + 4vw, 4.6rem)`, line height .92, letter spacing -.012em, word spacing .07em |
| Body | Anuphan variable, 100 to 700, Latin and Thai (`--font-body`) | 400, `1.0625rem`/1.6 |
| Labels | JetBrains Mono variable, Latin only (`--font-mono`) | `.meta`: 500, `.92rem`/1.5, `--soft`. For dates, categories, places and the label on `.explore`. Never for sentences |

- Emphasis, labels and headings in the body font use weight 650.
- The display file has one weight and no Thai, so keep Thai text in the body font.

| Place | Size |
| --- | --- |
| Hero, desktop | `min(14.2vw, 16.2svh, 13.2rem)`, line height .84, capitals |
| Case study title | `clamp(3.4rem, 1rem + 11vw, 10rem)` |
| Project band title and contact band | `clamp(3rem, 1rem + 9vw, 8.5rem)` |
| Proof Lab title | `clamp(3.2rem, 1rem + 10vw, 9.5rem)`, capitals |
| Section heading | `.display` |
| Tagline | `clamp(1.3rem, 1.15rem + .6vw, 1.65rem)`, weight 650 |
| Lede | `clamp(1.15rem, 1.05rem + .45vw, 1.4rem)`, at most 36em wide |
| Card or item heading | 1.2 to 1.35rem |
| Notes and captions | .95 to 1rem |

Headings use `text-wrap: balance`, ledes use `pretty`. Numbers that change or line up use `tabular-nums`.

## Space and layout

- `.wrap` is at most 82rem wide, with 1.25rem at each side, or 3rem from 60rem up.
- `--gap`, `clamp(4.5rem, 9vw, 8rem)`, separates sections.
- There is no numbered spacing scale. Common steps are .8, 1.2, 1.4, 2 and 2.5rem. Reuse a nearby value before adding one.
- Reading width is 44rem in a case study.
- Bands run the full width and change tone. Two neighbors should not look alike, so `tone` and `card` vary by project. Every case study has the same order of sections.

Breakpoints are written in rem. The main one is **60rem** (desktop layout). **48rem** starts two columns and full tables, and **40rem** and **72rem** adjust grids. **75rem** only sets the size of the drawing beside the contact headline, which it would touch at 72rem. Rules for 47.99, 40, 34, 30, 26 and 23rem and below fix single components on small screens. Do not add another before trying these.

## Shape and depth

- Corners are square. Only plotted points are round.
- There are no drop shadows. Depth comes from tone and panels. The `box-shadow` rules in the code draw flat bars or extend a hover area.
- Lines are 1px `--rule`. A 3 to 4px line in ink or royal opens a group. A 5 to 6px red bar on the left marks a checked result.
- The only gradients draw the headline marker and the diagonal line on a skipped record.
- Stacking uses 1 inside the hero and 5 for the skip link.

## Components

| Component | Pattern |
| --- | --- |
| `.button` | Square, 2px border, padding 1.05rem 1.5rem, weight 650. `.plain` is the outline version. In the lab, `.hot` is for the action that breaks or tests something |
| Links | Underlined, offset .2em. The line thickens on hover |
| Navigation | Text with a 3px line under the current or hovered page. No menu button; it fits at 320px |
| `Explore` (`.explore`) | A native `<details>`. The full-width royal bar is the control. It says what is inside before anyone opens it |
| `MoreWork` (`.more`) | Projects that are not featured, two in a row, without a picture. Always ink, so the page keeps one dark band between the pale ones |
| `Experience` (`.jobs`) | Splits work into what I did myself, helped with and worked with |
| `Skills` | Each skill once, with where it was used. The search box needs JavaScript, the list does not |
| `ProjectCard` | The whole row is one link. Layout `left`, `right` or `wide` comes from the project file |
| `ProjectHero`, `.brief`, `Flow`, `Architecture`, `Decisions` | The parts of a case study, in a fixed order |
| `EvidencePanel` (`.proof`) | Claim, check, result. The result has the red bar. Below 48rem each row becomes a block |
| `ProjectMetrics` | Number in display type with a red bar and its source under it. Never a number without a source |
| `Level`, `StatusDisplay` | Empty, half or ticked square, plus the word No, Partly or Yes |
| Proof Lab | Tabs, numbered steps, stage and Back/Next. Tabs work with arrow keys |
| Form controls | Native inputs with `accent-color`. Choices are full-width labels on a panel |
| Tables | Real tables with row and column headers. Wide ones scroll inside `.scroll` |

There are no dialogs, drawers, menus, toasts or dark theme. Do not add them without a need on the page.

## States

| State | Treatment |
| --- | --- |
| Focus | 3px `--link` outline, 3px outside. Inside the edge (-5 or -6px) where the outline would be cut off. The skip link's is white, inside its dark box |
| Hover | Colors invert on buttons, underlines thicken on links. Instant. A new hover background goes in `@media (hover: hover)`, so it does not stick after a tap |
| Selected | `--act` fill on tabs, `--act` border on steps and choices |
| Disabled | `aria-disabled`, opacity .45, still focusable |
| Passed or stopped | The word first (Yes/No, Passed/Not passed), then color |
| No result yet | A sentence that says what to do next |
| Loading | None. Pages are static and the lab makes no requests |
| Without JavaScript | `.needs-js` controls disappear and every lab step is shown |

## Motion

Motion is rare, and all of it sits in one `prefers-reduced-motion: no-preference` block at the end of `global.css`. With reduced motion, nothing moves.

| What | Value |
| --- | --- |
| Portrait rises once on load | .7s `cubic-bezier(.2, .8, .2, 1)`, 5% |
| Red marker behind "I prove" after "Check this page" | .45s, same curve |
| DeepTraffic week draws as it scrolls in | Scroll-driven, only where supported |
| Cursor after the build line on the home page | Blinks four times, then stays |
| Arrow on `.explore` | .2s turn, same curve |
| Page change | Browser view transition |
| Links within a page | Smooth scroll |

New motion goes in that block, uses that curve, and explains a change of state. Never put motion on text that people read as evidence. CSS is enough; do not add a library.

## Accessibility and performance

The tests enforce these, so a design change has to keep them:

- axe finds no violations on any page or in any lab step.
- Every page fits a 320px screen without scrolling sideways.
- The lab works with a keyboard alone and can be read without JavaScript.
- There are no third-party requests, and little script.

## Extending it

1. Look for a tone, token or component that already does the job.
2. If none does, add the smallest rule to `global.css`, next to its relatives.
3. A new color has to belong to a tone and meet the contrast above.
4. Check at 320px, 768px and 1440px, with the keyboard, and with reduced motion.
5. Run `npm run verify`.
6. Record the change here when it adds or changes a token, component or rule.
