/** Filters the skill list as someone types. Every word has to match the skill, its group or a place it was used. */
const input = document.getElementById('skill-q') as HTMLInputElement | null;
const count = document.getElementById('skill-count')!;
const items = [...document.querySelectorAll<HTMLElement>('[data-skill]')];
const groups = [...document.querySelectorAll<HTMLElement>('[data-group]')];

const filter = () => {
  const words = input!.value.toLowerCase().split(/\s+/).filter(Boolean);
  for (const item of items) item.hidden = !words.every((w) => item.dataset.skill!.includes(w));
  for (const group of groups) group.hidden = !group.querySelector('[data-skill]:not([hidden])');
  const shown = items.filter((i) => !i.hidden).length;
  count.textContent = !words.length ? `${items.length} skills` : shown ? `${shown} of ${items.length} skills` : 'No match. Try another word, or clear the search.';
};
input?.addEventListener('input', filter);
if (input?.value) filter();
