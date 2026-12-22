/** "Check this page" measures the page in the visitor's own browser and reports what it finds, good or bad. */

let paint = 0;
let shift = 0;
const watch = (type: string, take: (e: PerformanceEntry & { value?: number; hadRecentInput?: boolean }) => void) => {
  if (!PerformanceObserver.supportedEntryTypes?.includes(type)) return false;
  new PerformanceObserver((list) => list.getEntries().forEach(take)).observe({ type, buffered: true });
  return true;
};
const hasPaint = watch('largest-contentful-paint', (e) => (paint = e.startTime));
const hasShift = watch('layout-shift', (e) => {
  if (!e.hadRecentInput) shift += e.value ?? 0;
});

document.getElementById('check-page')?.addEventListener('click', () => {
  const files = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  const [page] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const outside = files.filter((f) => new URL(f.name).origin !== location.origin).length;
  const kb = Math.round([page, ...files].reduce((sum, f) => sum + (f?.transferSize ?? 0), 0) / 1024);
  const unnamed = document.querySelectorAll('img:not([alt])').length;
  const seconds = (hasPaint && paint ? paint : page.domContentLoadedEventEnd) / 1000;

  // [passed, text]
  const results: [boolean, string][] = [
    [seconds <= 2.5, `${hasPaint && paint ? 'Main content shown' : 'Page ready'} in ${seconds.toFixed(1)} s. The target is 2.5 s.`],
    ...(hasShift ? ([[shift <= 0.1, `Layout moved by ${shift.toFixed(2)}. The target is 0.1.`]] as [boolean, string][]) : []),
    [outside === 0, outside ? `${outside} requests went to other sites.` : 'No requests to other sites, and no trackers.'],
    [unnamed === 0, unnamed ? `${unnamed} images have no text alternative.` : `All ${document.images.length} images are described or marked as decoration.`],
  ];
  document.getElementById('hero')!.dataset.checked = '';
  document.getElementById('check-say')!.replaceChildren(
    Object.assign(document.createElement('i')),
    `Measured just now in your browser. ${results.filter(([ok]) => ok).length} of ${results.length} passed${kb ? `, with ${kb} KB downloaded so far` : ''}.`,
  );
  document.getElementById('check-results')!.replaceChildren(
    ...results.map(([ok, text]) => {
      const li = document.createElement('li');
      li.className = ok ? 'pass' : 'stop';
      const word = document.createElement('b');
      word.textContent = ok ? 'Passed' : 'Not passed';
      li.append(word, ` ${text}`);
      return li;
    }),
  );
  document.querySelector('.legend')!.scrollIntoView({ block: 'nearest' });
});
