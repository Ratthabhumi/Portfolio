import { z } from 'astro/zod';

/**
 * The shape of a project file. Unknown fields are rejected, so a typo or an
 * unquoted comma stops the build instead of quietly losing text.
 * docs/ADDING_A_PROJECT.md explains each field in plain words.
 */
const text = (what: string) => z.string({ error: `${what} is missing. If the text has a comma or colon, put it in quotes.` }).min(1, `${what} is empty`);
const link = z.url({ error: 'Use a full address that starts with https://' });
const day = z.preprocess(
  // YAML turns 2026-12-23 into a date. Keep it as text, and allow a month alone.
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string({ error: 'Add a date, such as 2026-12-23' }).regex(/^\d{4}-\d{2}(-\d{2})?$/, 'Write the date as 2026-12-23, or 2026-12 if only the month is known'),
);

/** Rejects unknown fields and says what usually causes them. */
const strict = <S extends z.ZodRawShape>(shape: S) =>
  z.strictObject(shape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? `Unknown field ${issue.keys.map((k) => `"${k}"`).join(', ')}. Check the spelling, and put quotes around text that has a comma or colon.`
        : undefined,
  });

const status = strict({
  level: z.enum(['yes', 'partly', 'no'], { error: "level must be 'yes', 'partly' or 'no', in quotes" }),
  note: text('The note that explains this status'),
});

/** Where a number or result comes from. Required wherever one is shown. */
const proof = {
  kind: z.enum(['synthetic', 'local', 'end-to-end', 'real-world', 'production'], {
    error: 'kind must be synthetic, local, end-to-end, real-world or production',
  }),
  /** rerun: run again for this page. recorded: taken from the project's own records. */
  verification: z.enum(['rerun', 'recorded'], { error: 'verification must be rerun or recorded' }),
  measuredAt: day,
  source: text('source, which says where the result is recorded,'),
  url: link.optional(),
};

export const SECTIONS = ['flow', 'decisions', 'architecture', 'gallery', 'evidence'] as const;

export const projectSchema = <T extends z.ZodType>(image: () => T) =>
  strict({
    title: text('title'),
    /** One line under the title. */
    tagline: text('tagline'),
    /** Used in the project list, search results and shared links. */
    summary: text('summary').max(200, 'summary must be 200 characters or fewer'),
    category: text('category'),
    updatedAt: day,
    implementationStatus: status,
    testingStatus: status,
    verificationStatus: status,
    productionReadiness: status,
    brief: strict({ problem: text('problem'), contribution: text('contribution'), result: text('result') }),

    // Everything below is optional.
    /** false keeps the page, its images and every link to it out of the public site. */
    published: z.boolean().default(false),
    /** true gives the project a full-width band on the home page. */
    featured: z.boolean().default(false),
    /** Lower comes first. */
    order: z.number().default(100),
    /** Page colour. */
    tone: z.enum(['mist', 'ink', 'white', 'sky']).default('mist'),
    /** Layout in the project list: picture on the right, on the left, or full width. */
    card: z.enum(['right', 'left', 'wide']).default('right'),
    /** A diagram built for one project, from src/components/visuals/. */
    visual: z.enum(['ocr-scan', 'approval-gate', 'forecast-week', 'import-twice']).optional(),
    /** What the home page band shows: the diagram, or heroImage. Without a diagram it shows heroImage. */
    homeShows: z.enum(['visual', 'image']).default('visual'),
    /** The main screenshot, for the project list. */
    heroImage: strict({ src: image(), alt: text('alt') }).optional(),
    gallery: z.array(strict({ src: image(), alt: text('alt'), caption: text('caption') })).default([]),
    technology: z.array(z.string()).default([]),
    repositoryLink: link.optional(),
    demoLink: strict({ url: link, note: text('The note about when the demo is available') }).optional(),
    otherLinks: z.array(strict({ label: text('label'), url: link })).default([]),
    /** Shown when the source cannot be public. */
    accessNote: z.string().optional(),
    /** Up to three headline numbers. */
    metrics: z.array(strict({ value: text('value, in quotes,'), label: text('label'), ...proof })).max(3, 'Show at most three metrics').default([]),
    evidence: z.array(strict({ claim: text('claim'), check: text('check'), result: text('result, in quotes,'), ...proof })).default([]),
    decisions: z.array(strict({ chose: text('chose'), over: text('over').optional(), because: text('because') })).default([]),
    flow: strict({ caption: text('caption'), steps: z.array(strict({ name: text('name'), detail: text('detail') })).min(2) }).optional(),
    architecture: strict({
        caption: text('caption'),
        columns: z.array(
          strict({
            name: text('name'),
            /** check: true draws the red mark, for a part that checks the work. */
            parts: z.array(strict({ name: text('name'), detail: text('detail'), check: z.boolean().default(false) })),
          }),
        ),
      })
      .optional(),
    limitations: z.array(z.string()).min(1, 'List at least one limitation. Every project has one.'),
    /** The order of the sections on the case study page. */
    sections: z.array(z.enum(SECTIONS)).default([...SECTIONS]),
  });
