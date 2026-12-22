import { expect, test } from '@playwright/test';
import { z } from 'astro/zod';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { projectSchema } from '../src/content/schema';

const schema = projectSchema(() => z.string());
const front = (text: string) => parse(text.split(/^---$/m)[1]);
const template = readFileSync('docs/new-project-template.md', 'utf8');
const problems = (data: unknown) => (schema.safeParse(data).error?.issues ?? []).map((i) => `${i.path.join('.')}: ${i.message}`).join('\n');
const proof = { kind: 'local', verification: 'rerun', measuredAt: '2026-12-23', source: 'Test suite' };

test('the template works as it is, and stays private until it is published', () => {
  expect(problems(front(template))).toBe('');
  expect(schema.parse(front(template)).published).toBe(false);
});

test('every optional part of the template is valid too', () => {
  // Uncomment each line that holds a field, and leave the plain notes alone.
  const full = template.replace(/^# (?=\s*(- )?[\w]+:( |$)|\s+- \{)/gm, '');
  const data = schema.parse(front(full));
  for (const key of ['heroImage', 'demoLink', 'repositoryLink', 'flow', 'architecture'] as const) expect(data[key], key).toBeTruthy();
  for (const key of ['gallery', 'metrics', 'evidence', 'decisions', 'technology'] as const) expect(data[key], key).not.toHaveLength(0);
});

test('mistakes are refused with a message that says what to do', () => {
  const good = front(template);
  expect(problems({ ...good, tagline: undefined })).toContain('tagline is missing');
  expect(problems({ ...good, tagLine: 'x' })).toContain('Unknown field "tagLine"');
  expect(problems({ ...good, updatedAt: '23 Dec' })).toContain('Write the date as 2026-12-23');
  expect(problems({ ...good, limitations: [] })).toContain('List at least one limitation');
  expect(problems({ ...good, testingStatus: { level: 'maybe', note: 'x' } })).toContain("level must be 'yes', 'partly' or 'no'");
  const metric = { value: '1', label: 'x', ...proof };
  expect(problems({ ...good, metrics: [metric] })).toBe('');
  for (const key of Object.keys(proof)) expect(problems({ ...good, metrics: [{ ...metric, [key]: undefined }] }), key).toContain(`metrics.0.${key}`);
});

test('only published projects are in the build', () => {
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  const list = readFileSync('dist/projects/index.html', 'utf8');
  for (const file of readdirSync('src/content/projects').filter((f) => /^[^_].*\.md$/.test(f))) {
    const slug = file.slice(0, -3);
    const { published = false } = front(readFileSync(`src/content/projects/${file}`, 'utf8'));
    expect(existsSync(`dist/projects/${slug}/index.html`), slug).toBe(published);
    expect(sitemap.includes(`/projects/${slug}/`), slug).toBe(published);
    expect(list.includes(`/projects/${slug}/`), slug).toBe(published);
  }
});
