/** The Proof Lab. Everything runs in the visitor's browser. Nothing is sent anywhere. */

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const num = (n: number) => n.toLocaleString('en');
const sha256 = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const el = (tag: string, text = '', cls = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const row = (...cells: (string | Node)[]) => {
  const tr = document.createElement('tr');
  for (const c of cells) {
    const td = document.createElement('td');
    td.append(c);
    tr.append(td);
  }
  return tr;
};
const picked = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)!.value;
const onPick = (name: string, run: () => void) => document.querySelectorAll(`input[name="${name}"]`).forEach((i) => i.addEventListener('change', run));

/** Runs when a step opens, so each step starts from the visitor's earlier choices. */
const enter: Record<string, (step: number) => void> = {};

/* OCR_Center: a score is not proof. */
if ($('lab-ocr-center')) {
  const lines = [...document.querySelectorAll<HTMLElement>('[data-line]')];
  const fixes = [...document.querySelectorAll<HTMLInputElement>('[data-fix]')];
  const cut = $<HTMLInputElement>('ocr-cut');
  const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
  const machine = $('ocr-machine').textContent!;

  const read = (step: number) => {
    const limit = Number(cut.value);
    $('ocr-cut-out').textContent = cut.value;
    let checked = 0;
    let caught = 0;
    for (const line of lines) {
      const low = Number(line.dataset.score) < limit;
      const wrong = line.dataset.wrong !== undefined;
      line.classList.toggle('least', low);
      document.querySelector(`[data-box="${line.dataset.line}"]`)!.classList.toggle('least', step === 2 ? wrong : low);
      checked += Number(low);
      caught += Number(low && wrong);
    }
    const missed = 5 - caught;
    $('ocr-verdict').textContent =
      `You check ${checked} of 12 lines and catch ${caught} of the 5 mistakes. ` +
      (missed === 0 ? 'Nothing slips through, but you had to read almost everything.' : `${missed} would go through as correct.`);
  };
  const fix = () => {
    for (const input of fixes) {
      const ok = tidy(input.value) === input.dataset.truth;
      input.closest('.fix')!.classList.toggle('ok', ok);
      input.nextElementSibling!.textContent = ok ? 'Matches the page' : '';
    }
  };
  const result = async () => {
    const text = machine.split('\n');
    let changed = 0;
    for (const input of fixes) {
      const i = Number(input.dataset.fix);
      if (tidy(input.value) !== text[i]) changed++;
      text[i] = tidy(input.value);
    }
    $('ocr-human').textContent = changed ? text.join('\n') : 'No correction yet. Go back one step to make one.';
    $('ocr-kept').textContent = `${changed} ${changed === 1 ? 'line' : 'lines'} corrected. The machine reading still has the hash ${(await sha256(machine)).slice(0, 12)}, the same as before you started.`;
  };
  cut.addEventListener('input', () => read(1));
  fixes.forEach((i) => i.addEventListener('input', fix));
  $('ocr-fill').addEventListener('click', () => {
    for (const input of fixes) input.value = input.dataset.truth!;
    fix();
  });
  enter['ocr-center'] = (step) => (step === 3 ? void result() : (read(step), fix()));
}

/* Chat_HAND: one approval for one exact request, and a log that shows edits. */
if ($('lab-chat-hand')) {
  const asks = {
    read: { task: 'Summarise the README', role: 'read-only', path: 'demo-shop/README.md', done: 'Agent read 1 file and changed 0' },
    write: { task: 'Fix a typo in the README', role: 'write', path: 'demo-shop/README.md', done: 'Agent changed 1 file, and the change check saw 1' },
    other: { task: 'Read notes from another project', role: 'read-only', path: 'demo-diary/notes.md', done: '' },
    secret: { task: 'Open the .env file', role: 'read-only', path: 'demo-shop/.env', done: '' },
  };
  type Ask = keyof typeof asks;
  let answer: 'approve' | 'deny' | 'swap' | null = null;
  let tampered = false;
  const ask = () => asks[picked('chat-ask') as Ask];
  const request = (agent = 'agent-v1') => JSON.stringify({ project: 'demo-shop', task: ask().task, role: ask().role, path: ask().path, agent }, null, 2);
  const inside = () => ask().path.startsWith('demo-shop/');
  const open = () => !ask().path.endsWith('.env');
  const allowed = () => inside() && open();

  const route = () => {
    const checks: [boolean, string][] = [
      [true, 'The project demo-shop is registered'],
      [inside(), inside() ? 'The path stays inside its folder' : 'The path leaves its folder'],
      [open(), open() ? 'The path is not protected' : 'The path is protected'],
    ];
    $('chat-checks').replaceChildren(...checks.map(([ok, text]) => el('li', text, ok ? 'pass' : 'stop')));
    $('chat-route').textContent = allowed() ? 'Allowed so far. Now it waits for a person.' : 'Refused. You are never asked, and no agent starts.';
  };
  const approve = async () => {
    const swapped = answer === 'swap';
    const before = await sha256(request());
    const now = swapped ? await sha256(request('agent-v2')) : before;
    $('chat-request').textContent = request(swapped ? 'agent-v2' : undefined);
    $('chat-hash').textContent = now;
    $('chat-buttons').hidden = !allowed();
    document.querySelectorAll('[data-answer]').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.answer === answer)));
    $('chat-answer').textContent = !allowed()
      ? 'Nothing to approve. The request was refused one step earlier.'
      : answer === 'approve' ? 'Approved for this hash. The job runs once in a new sandbox, and the approval is used up.'
      : answer === 'deny' ? 'Refused. No agent starts.'
      : swapped ? `You approved ${before.slice(0, 12)}. The request is now ${now.slice(0, 12)}, so the approval does not count and nothing runs.`
      : 'Waiting for you.';
  };
  const audit = async () => {
    const events = [`Request received: ${ask().task}`];
    if (!allowed()) events.push('Refused by the project rules', 'No agent started');
    else {
      events.push('Allowed by the project rules');
      if (answer === 'approve') events.push('Approved on the PC, single use', ask().done);
      else if (answer === 'deny') events.push('Refused on the PC', 'No agent started');
      else if (answer === 'swap') events.push('Approved on the PC, single use', 'Hash does not match, no agent started');
      else events.push('Still waiting for approval');
    }
    // Write the true chain first. Then read it back, as a checker would.
    const log: { text: string; prev: string; own: string }[] = [];
    for (const text of events) {
      const prev = log.at(-1)?.own ?? '0'.repeat(64);
      log.push({ text, prev, own: await sha256(prev + text) });
    }
    if (tampered) log[0].text = 'Request received: Nothing important';
    let broken = -1;
    for (const [i, r] of log.entries()) if (broken < 0 && (await sha256(r.prev + r.text)) !== r.own) broken = i;
    $('chat-log').replaceChildren(
      ...log.map((r, i) => {
        const tr = row(String(i + 1), r.text, el('code', r.prev.slice(0, 10)), el('code', r.own.slice(0, 10)));
        if (i === broken) tr.className = 'broken';
        return tr;
      }),
    );
    $('chat-tamper').textContent = tampered ? 'Put record 1 back' : 'Secretly edit record 1';
    $('chat-chain').textContent = broken < 0
      ? `All ${log.length} records match their hashes.`
      : 'Record 1 no longer matches its own hash. Giving it a new hash would break the link from record 2, and so on to the end.';
  };
  onPick('chat-ask', () => {
    answer = null;
    tampered = false;
  });
  document.querySelectorAll<HTMLElement>('[data-answer]').forEach((b) =>
    b.addEventListener('click', () => {
      answer = b.dataset.answer as typeof answer;
      void approve();
    }),
  );
  $('chat-tamper').addEventListener('click', () => {
    tampered = !tampered;
    void audit();
  });
  enter['chat-hand'] = (step) => {
    if (step === 1) route();
    if (step === 2) void approve();
    if (step === 3) void audit();
  };
}

/* DeepTraffic: guess, forecast, count, then score. */
if ($('lab-deeptraffic')) {
  // hour, count 1 hour before, 24 hours before, 168 hours before, forecast, low, high, counted
  type Hour = [number, number, number, number, number, number, number, number];
  const days: { label: string; hours: Hour[] }[] = JSON.parse($('dt').dataset.days!);
  const hour = $<HTMLInputElement>('dt-hour');
  const guess = $<HTMLInputElement>('dt-guess');
  let step = 0;
  // A narrow screen gets a narrower drawing, so the labels keep their size.
  const narrow = matchMedia('(max-width: 47.99rem)');
  let width = 720;
  const x = (h: number) => 50 + (h / 23) * (width - 65);
  const y = (v: number) => 265 - (v / 7000) * 250;
  const hits = (h: Hour) => h[7] >= h[5] && h[7] <= h[6];

  const draw = () => {
    width = narrow.matches ? 380 : 720;
    $('dt-chart').setAttribute('viewBox', `0 0 ${width} 300`);
    const day = days[Number(picked('dt-day'))];
    const at = Number(hour.value);
    const h = day.hours[at];
    const [, h1, h24, h168, forecast, low, high, counted] = h;
    const clock = `${String(at).padStart(2, '0')}:00`;
    $('dt-hour-out').textContent = clock;
    $('dt-h1').textContent = num(h1);
    $('dt-h24').textContent = num(h24);
    $('dt-h168').textContent = num(h168);
    $('dt-guess-out').textContent = num(Number(guess.value));
    const mine = Math.abs(Number(guess.value) - counted);
    const model = Math.abs(forecast - counted);
    const inside = day.hours.filter(hits).length;
    $('dt-forecast').textContent = `The network says ${num(forecast)}, and expects between ${num(low)} and ${num(high)}. You said ${num(Number(guess.value))}.`;
    $('dt-actual').textContent =
      `${num(counted)} vehicles, ${hits(h) ? 'inside' : 'outside'} the range. You were off by ${num(mine)} and the network by ${num(model)}. ` +
      (mine === model ? 'A draw.' : mine < model ? 'You win this hour.' : 'The network wins this hour.');
    $('dt-eval').textContent = `${inside} of 24 hours landed inside the range on this day. Over the full test year it was 90.3% of 8,665 hours, against a target of 90%.`;

    const shown = step === 3 ? day.hours : day.hours.slice(0, at);
    const line = (hs: Hour[]) => hs.map((r) => `${x(r[0])},${y(r[7])}`).join(' ');
    const dot = (cx: number, v: number, cls: string, r = 6) => `<circle class="${cls}" cx="${cx}" cy="${y(v)}" r="${r}"/>`;
    let svg = [0, 2000, 4000, 6000].map((t) => `<line class="grid" x1="50" x2="${width - 15}" y1="${y(t)}" y2="${y(t)}"/><text x="42" y="${y(t) + 5}" text-anchor="end">${num(t)}</text>`).join('');
    svg += [0, 6, 12, 18, 23].map((t) => `<text x="${x(t)}" y="292" text-anchor="middle">${String(t).padStart(2, '0')}:00</text>`).join('');
    if (step === 3) {
      svg += `<polygon class="band" points="${day.hours.map((r) => `${x(r[0])},${y(r[6])}`).join(' ')} ${day.hours.toReversed().map((r) => `${x(r[0])},${y(r[5])}`).join(' ')}"/>`;
      svg += `<polyline class="seen" points="${line(shown)}"/>`;
      svg += day.hours.filter((r) => !hits(r)).map((r) => dot(x(r[0]), r[7], 'miss', 5)).join('');
    } else {
      svg += `<line class="now" x1="${x(at)}" x2="${x(at)}" y1="15" y2="265"/><polyline class="seen" points="${line(shown)}"/>`;
      if (shown.length === 1) svg += dot(x(0), shown[0][7], 'count', 4);
      if (step > 0) svg += `<rect class="band" x="${x(at) - 9}" width="18" y="${y(high)}" height="${y(low) - y(high)}"/><line class="mid" x1="${x(at) - 9}" x2="${x(at) + 9}" y1="${y(forecast)}" y2="${y(forecast)}"/>`;
      svg += dot(x(at) + (step > 0 ? 22 : 0), Number(guess.value), 'guess');
      svg += `<text class="tag" x="${x(at) + (step > 0 ? 34 : 12)}" y="${y(Number(guess.value)) + 5}" ${at > (width < 720 ? 16 : 19) ? 'text-anchor="end" transform="translate(-46 0)"' : ''}>You</text>`;
      if (step === 2) svg += dot(x(at), counted, hits(h) ? 'count' : 'miss', 7);
    }
    $('dt-chart').innerHTML = svg;
    $('dt-chart').setAttribute('aria-label', step === 3 ? `Counts and ranges for all 24 hours. ${24 - inside} hours fall outside the range.` : `Vehicles counted each hour up to ${clock}, with your guess${step ? ' and the forecast range' : ''}${step === 2 ? ' and the real count' : ''}.`);
  };
  const reset = () => {
    guess.value = String(days[Number(picked('dt-day'))].hours[Number(hour.value)][1]);
    draw();
  };
  onPick('dt-day', reset);
  hour.addEventListener('input', reset);
  guess.addEventListener('input', draw);
  narrow.addEventListener('change', draw);
  reset();
  enter.deeptraffic = (s) => {
    step = s;
    draw();
  };
}

/* EIMS: the fingerprint decides what is new. */
if ($('lab-eims')) {
  type Event = { event_id: number; provider: string; severity: string; channel: string; record_id: number; occurrence_time: string; message: string };
  const computer = $('eims').dataset.computer!;
  const report: Event[] = JSON.parse($('eims').dataset.events!);
  const extra: Event = { event_id: 41, provider: 'Microsoft-Windows-Kernel-Power', severity: 'Critical', channel: 'System', record_id: 1018, occurrence_time: '2026-12-20T12:05:00', message: 'The system has rebooted without cleanly shutting down first.' };
  const priority: Record<string, number> = { Critical: 3, Error: 2, Warning: 1 };
  const print = (e: Event) => sha256([computer, e.channel, e.provider, e.record_id, e.occurrence_time].join('|'));
  const analysed = (events: Event[]) => events.toSorted((a, b) => (priority[b.severity] ?? 0) - (priority[a.severity] ?? 0)).slice(0, 10);

  const load = async (step: number) => {
    const choice = step === 1 ? 'first' : picked('eims-again');
    const drive = choice === 'one' ? [...report, extra] : choice === 'edited' ? report.map((e, i) => (i ? e : { ...e, message: 'Nothing to see here.' })) : report;
    const stored = new Set(step === 1 ? [] : await Promise.all(report.map(print)));
    const prints = await Promise.all(drive.map(print));
    const fresh = drive.filter((_, i) => !stored.has(prints[i]));
    const chosen = new Set(analysed(fresh));
    $('eims-cells').replaceChildren(...drive.map((e, i) => el('i', '', stored.has(prints[i]) ? 'dup' : chosen.has(e) ? 'done' : 'new')));
    const counts: [string, number][] = [['Received', drive.length], ['New', fresh.length], ['Analysed', chosen.size], ['Skipped', drive.length - fresh.length]];
    $('eims-counts').replaceChildren(
      ...counts.map(([name, n]) => {
        const div = el('div', '', name === 'Skipped' && n ? 'hit' : '');
        div.append(el('dt', name), el('dd', String(n)));
        return div;
      }),
    );
    const show = choice === 'one' ? 18 : 0;
    $('eims-which').textContent = `record ${drive[show].record_id}:`;
    $('eims-hash').textContent = prints[show];
    $('eims-verdict').textContent = {
      first: 'All 18 are new. The 10 most severe are analysed, and the other 8 are stored for later.',
      same: 'Every fingerprint is already stored, so nothing is added and nothing is analysed twice.',
      one: 'Only the new event is stored and analysed.',
      edited: 'Skipped as well. The fingerprint covers the machine, channel, provider, record number and time, but not the message. The stored original stays, but nothing tells you the text differed. That is a real gap in this design.',
    }[choice]!;
  };
  const findings = analysed(report);
  const source = () => {
    const e = findings[Number(picked('eims-finding'))];
    const facts: [string, string | number][] = [['Machine', computer], ['Record', e.record_id], ['Channel', e.channel], ['Provider', e.provider], ['Time', e.occurrence_time.replace('T', ' ')], ['Message', e.message]];
    $('eims-source').replaceChildren(
      ...facts.map(([name, value]) => {
        const div = el('div');
        div.append(el('dt', name), el('dd', String(value)));
        return div;
      }),
    );
  };
  findings.forEach((e, i) => {
    const label = el('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'eims-finding', value: String(i), checked: i === 0 });
    label.append(input, el('span', `${e.severity}, event ${e.event_id}, record ${e.record_id}`));
    $('eims-findings').append(label);
  });
  onPick('eims-finding', source);
  onPick('eims-again', () => void load(2));
  source();
  enter.eims = (step) => {
    if (step === 1 || step === 2) void load(step);
  };
}

/* Steps, tabs and links such as #lab-eims. */
const lab = $('proof-lab');
if (lab) {
  const demos = [...lab.querySelectorAll<HTMLElement>('.demo')];
  const tabs = [...lab.querySelectorAll<HTMLElement>('[role="tab"]')];

  for (const demo of demos) {
    const steps = [...demo.querySelectorAll<HTMLElement>('[data-go]')];
    const prev = demo.querySelector<HTMLButtonElement>('[data-prev]')!;
    const next = demo.querySelector<HTMLButtonElement>('[data-next]')!;
    let current = 0;
    const go = (to: number, announce = true) => {
      current = to;
      demo.dataset.at = String(to);
      steps.forEach((s, i) => (i === to ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current')));
      demo.querySelectorAll<HTMLElement>('[data-step]').forEach((s) => (s.hidden = Number(s.dataset.step) !== to));
      demo.querySelectorAll<HTMLElement>('[data-on]').forEach((s) => (s.hidden = !s.dataset.on!.split(' ').includes(String(to))));
      // Keep both buttons focusable, so a keyboard user is never dropped at either end.
      prev.setAttribute('aria-disabled', String(to === 0));
      next.textContent = to === steps.length - 1 ? 'Start again' : 'Next step';
      enter[demo.dataset.demo!]?.(to);
      if (announce) demo.querySelector('[data-status]')!.textContent = `Step ${to + 1} of ${steps.length}: ${demo.querySelector(`[data-step="${to}"] h4`)!.textContent}`;
    };
    steps.forEach((s, i) => s.addEventListener('click', () => go(i)));
    prev.addEventListener('click', () => current > 0 && go(current - 1));
    next.addEventListener('click', () => go((current + 1) % steps.length));
    go(0, false);
  }

  const show = (id: string) => {
    const tab = tabs.find((t) => t.getAttribute('aria-controls') === id);
    if (!tab) return false;
    for (const t of tabs) {
      t.setAttribute('aria-selected', String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    }
    demos.forEach((d) => (d.hidden = d.id !== id));
    lab.className = `lab tone-${tab.dataset.tone}`;
    return true;
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(tab.getAttribute('aria-controls')!));
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const target = tabs.at(to % tabs.length)!;
      show(target.getAttribute('aria-controls')!);
      target.focus();
    });
  });
  const fromAddress = () => show(location.hash.slice(1)) && lab.scrollIntoView();
  show(demos[0].id);
  lab.dataset.ready = '';
  fromAddress();
  addEventListener('hashchange', fromAddress);
}
