// Deck registry: configuration, sources, facts, slide registration and the slide frame.
// Shared file: part authors call Deck.register() from their own parts/partN.js.
(() => {
  'use strict';

  const D = window.Deck;
  const STAGE = Object.freeze({ width: 1920, height: 1080 });
  const LIMITS = Object.freeze({ cues: 3, cueWords: 12 });
  const LAYOUTS = Object.freeze(['default', 'bare']);

  const params = new URLSearchParams(window.location.search);
  const flags = Object.freeze({
    sample: params.has('sample'),
    capture: params.has('capture'),
    reduced: params.has('reduced') || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    theme: params.get('theme') === 'light' ? 'light' : 'dark',
    seekTo: params.has('t') ? Number(params.get('t')) : null,
  });

  let meta = null;
  let sources = Object.freeze({});
  let facts = Object.freeze({});
  let slides = Object.freeze([]);
  let errors = Object.freeze([]);

  // Errors are loud: console, a visible overlay, and Deck.errors for the capture tool.
  const fail = (message) => {
    errors = Object.freeze([...errors, message]);
    console.error(`[deck] ${message}`);
    const box = document.getElementById('dk-errors');
    if (box) { box.hidden = false; box.textContent = errors.join('\n'); }
    return new Error(message);
  };

  // The text of a piece of markup, for a label or a list: a tag stands for a space, but not
  // before a punctuation mark, so that "hint<em>, and</em>" reads "hint, and".
  const plain = (html) => String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/ ([,;:.!?])/g, '$1').trim();
  const words = (html) => plain(html).split(' ').filter(Boolean);

  // What every part gives: `name`, which the kicker reads. The deck gives `authors`, the
  // names in the paper's order, and `speakers`, the same names in the order they speak: the
  // title slide lists the speakers, each with an equal-contribution mark and its number.
  // Speakers who are not the authors, each once, are rejected.
  const PART_FIELDS = Object.freeze(['name']);

  const configure = (config) => {
    if (!config || !config.title || !config.parts) throw fail('Deck.configure needs { title, authors, speakers, parts }');
    Object.entries(config.parts).forEach(([n, part]) => {
      const missing = PART_FIELDS.filter((field) => !part || typeof part[field] !== 'string' || !part[field].trim());
      if (missing.length) throw fail(`Deck.configure: part ${n} has ${missing.map((field) => `no ${field}`).join(', ')}`);
    });
    const authors = config.authors;
    if (!Array.isArray(authors) || authors.length === 0 || authors.some((a) => typeof a !== 'string' || !a.trim())) {
      throw fail('Deck.configure: authors must be a non-empty list of names');
    }
    const speakers = config.speakers;
    const sorted = (names) => JSON.stringify([...names].sort());
    if (!Array.isArray(speakers) || speakers.some((s) => typeof s !== 'string') || sorted(speakers) !== sorted(authors)) {
      throw fail('Deck.configure: speakers must be the authors, each once, in the order they speak');
    }
    meta = Object.freeze({
      ...config, authors: Object.freeze([...authors]), speakers: Object.freeze([...speakers]), parts: Object.freeze({ ...config.parts }),
    });
  };

  const addSources = (entries) => {
    Object.entries(entries).forEach(([key, s]) => {
      if (sources[key]) throw fail(`source "${key}" is registered twice`);
      if (!s.short || !s.title || !s.ref) throw fail(`source "${key}" needs { short, title, ref }`);
      if (s.own !== undefined && typeof s.own !== 'boolean') throw fail(`source "${key}": own must be true or false`);
    });
    sources = Object.freeze({ ...sources, ...entries });
  };

  const addFacts = (entries) => {
    Object.entries(entries).forEach(([key, f]) => {
      if (facts[key]) throw fail(`fact "${key}" is registered twice`);
      if (f.text === undefined || !f.src || !f.where) throw fail(`fact "${key}" needs { text, src, where }`);
      if (!sources[f.src]) throw fail(`fact "${key}" cites unknown source "${f.src}"`);
    });
    facts = Object.freeze({ ...facts, ...entries });
  };

  const fact = (key) => {
    if (!facts[key]) throw fail(`unknown fact "${key}"; register it with Deck.addFacts and its source`);
    return facts[key];
  };

  const normalizeCue = (cue) => (typeof cue === 'string' ? { text: cue, step: 0 } : { step: 0, ...cue });

  const validate = (def) => {
    const where = `slide "${def.id}"`;
    if (!def.id || !/^[a-z0-9-]+$/.test(def.id)) throw fail(`slide id "${def.id}" must be lowercase letters, digits, dashes`);
    if (slides.some((s) => s.id === def.id)) throw fail(`${where} is registered twice`);
    if (!meta) throw fail('Deck.configure must run before Deck.register');
    if (def.part !== 0 && !meta.parts[def.part]) throw fail(`${where}: unknown part ${def.part}`);
    if (def.part !== 0 && !def.id.startsWith(`p${def.part}-`)) throw fail(`${where}: id must start with "p${def.part}-"`);
    if (!def.title || !words(def.title).length) throw fail(`${where}: title is required (one conclusion sentence)`);
    if (!LAYOUTS.includes(def.layout)) throw fail(`${where}: layout must be one of ${LAYOUTS.join(', ')}`);
    if (!Array.isArray(def.cues) || def.cues.length > LIMITS.cues) throw fail(`${where}: cues must be an array of at most ${LIMITS.cues}`);
    if (def.layout === 'bare' && def.cues.length) throw fail(`${where}: the bare layout has no cue row; put the text in html`);
    def.cues.forEach((cue) => {
      const count = words(cue.text).length;
      if (!count || count > LIMITS.cueWords) throw fail(`${where}: cue "${cue.text}" has ${count} words (1 to ${LIMITS.cueWords})`);
    });
    if (!Array.isArray(def.cite)) throw fail(`${where}: cite must be an array of { src, where } (empty only if the slide states no fact)`);
    def.cite.forEach((c) => {
      if (!sources[c.src]) throw fail(`${where}: cite uses unknown source "${c.src}"`);
      if (c.named !== undefined && typeof c.named !== 'boolean') throw fail(`${where}: cite of "${c.src}": named must be true or false`);
      if (c.named && c.where) throw fail(`${where}: cite of "${c.src}" is named on screen, so the footer does not print it: leave "where" out`);
    });
    if (def.setup && typeof def.setup !== 'function') throw fail(`${where}: setup must be a function`);
  };

  const register = (input) => {
    const def = Object.freeze({
      layout: 'default', cite: undefined, html: '', kicker: null, ambient: false,
      ...input,
      cues: Object.freeze((input.cues ?? []).map(normalizeCue)),
    });
    validate(def);
    slides = Object.freeze([...slides, def]);
  };

  // A storyboard stands in for a slide that is not built yet (SPEC.md, section 8). Its id,
  // kicker, title, cues and cite are the real ones, so the engine and the lint check
  // them from the first day. `board` has one entry per step, the entrance first:
  //   label  the step's name (capture manifest, selftest messages)
  //   says   the words this step brings to the screen, one string per line; tools/words.mjs
  //          counts them toward the speaking time
  //   does   what the picture does at this step, for whoever builds the slide
  //   facts  keys of shared/facts.js that the step prints or rests on; an unknown key fails
  // `does` and the keys stand in elements marked data-aside: they are notes to the builder,
  // not words of the talk, and the word count skips them. Only the current step's block is
  // shown, so a block holds what is new at its step. A bare slide has no head, so its
  // kicker (the course block) is drawn on the board.
  const STORY_FIELDS = Object.freeze(['label', 'does']);
  const validateBoard = (id, board) => {
    const where = `slide "${id}"`;
    if (!Array.isArray(board) || !board.length) throw fail(`${where}: a storyboard needs board: [{ label, says, does }], one entry per step`);
    board.forEach((entry, i) => {
      const missing = STORY_FIELDS.filter((field) => !entry || typeof entry[field] !== 'string' || !entry[field].trim());
      if (missing.length) throw fail(`${where}: board step ${i} has ${missing.map((field) => `no ${field}`).join(', ')}`);
      if (!Array.isArray(entry.says) || entry.says.some((line) => typeof line !== 'string' || !line.trim())) {
        throw fail(`${where}: board step ${i}: says must be a list of lines (it may be empty)`);
      }
      (entry.facts ?? []).forEach(fact);
    });
  };
  const boardStepName = (i, count) => (i === 0 ? 'entrance' : `click ${i} of ${count - 1}`);
  const boardHtml = (def, board) => `
    <div class="dk-board">
      ${def.layout === 'bare' && def.kicker ? `<div class="dk-kicker">${def.kicker}</div>` : ''}
      <div class="dk-board__steps">${board.map((entry, i) => `
        <section class="dk-board__step" data-board="${i}">
          <p class="dk-board__tag" data-aside>Storyboard · ${def.id} · ${boardStepName(i, board.length)} · ${entry.label}</p>
          <div class="dk-board__says">${entry.says.map((line) => `<p>${line}</p>`).join('')}</div>
          <p class="dk-board__does" data-aside><b>Picture</b> ${entry.does}</p>
          ${(entry.facts ?? []).length ? `<p class="dk-board__facts" data-aside><b>Facts</b> ${entry.facts.join(' · ')}</p>` : ''}
        </section>`).join('')}
      </div>
    </div>`;
  const storyboard = (input) => {
    const { board, ...rest } = input;
    validateBoard(input.id, board);
    register({
      ...rest,
      board: Object.freeze(board.map((entry) => Object.freeze({ ...entry, says: Object.freeze([...entry.says]), facts: Object.freeze([...(entry.facts ?? [])]) }))),
      html: boardHtml(rest, board),
      setup: (ctx) => {
        board.forEach((entry, i) => {
          const step = ctx.step({ label: entry.label });
          if (i > 0) step.tween(`[data-board="${i - 1}"]`, { opacity: [1, 0] }, { dur: D.timeline.DUR.micro });
          step.tween(`[data-board="${i}"]`, { opacity: [0, 1] }, { at: i > 0 ? D.timeline.DUR.micro : 0 });
        });
      },
    });
  };

  // A footer names the work of others that the slide rests on, and the place in it; the full
  // reference (arXiv id, journal) is on the generated sources slide, so a footer stays one
  // line in any font. A source marked `own` (shared/sources.js: the project's paper, its
  // extended draft, the earlier talk) is ours: the footer does not print it, and the sources
  // slide lists it like any other. A cite marked `named` is a source that the slide itself
  // names on screen (namedAs gives the forms that count; core/lint.js checks that one of
  // them is there): the footer does not print it a second time either.
  const citeText = (cite) => cite.filter((c) => !c.named && !sources[c.src].own).map((c) => [sources[c.src].short, c.where].filter(Boolean).join(', ')).join(' · ');
  const namedAs = (src) => [sources[src].short, sources[src].short.replace('&', 'and')];

  const kickerText = (def) => {
    if (def.kicker) return def.kicker;
    const part = meta.parts[def.part];
    return part ? `Part ${def.part} · ${part.name}` : '';
  };

  const element = (tag, className, html) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  };

  // Builds one slide: head (kicker + title), stage (the part's html), cues, footer (cite).
  const buildSlide = (def) => {
    const section = element('section', 'dk-slide');
    section.dataset.slide = def.id;
    section.dataset.part = String(def.part);
    section.dataset.layout = def.layout;
    const stage = element('div', 'dk-stage', def.html);
    const foot = element('footer', 'dk-foot');
    const footCite = citeText(def.cite);
    if (footCite) foot.append(element('span', 'dk-cite', footCite));
    if (def.layout === 'bare') {
      section.setAttribute('aria-label', words(def.title).join(' '));
      section.append(stage, foot);
      return { section, stage, cueNodes: [], headNodes: [] };
    }
    const head = element('header', 'dk-head');
    const kicker = element('div', 'dk-kicker', kickerText(def));
    const title = element('h2', 'dk-title', def.title);
    head.append(kicker, title);
    const cueList = element('ul', 'dk-cues');
    const cueNodes = def.cues.map((cue) => {
      const li = element('li', 'dk-cue', cue.text);
      cueList.append(li);
      return li;
    });
    section.append(head, stage, cueList, foot);
    return { section, stage, cueNodes, headNodes: [kicker, title] };
  };

  // Mounts a slide: frame, the part's setup(ctx), then the engine's own head and cue tracks.
  const mount = (def, host) => {
    const built = buildSlide(def);
    host.append(built.section);
    const timeline = D.timeline.create(built.section);
    const entrance = timeline.step({ label: 'enter' });
    let stepCalls = 0;
    const ctx = Object.freeze({
      el: built.section,
      stage: built.stage,
      part: def.part,
      reduced: flags.reduced,
      q: (selector) => {
        const node = built.section.querySelector(selector);
        if (!node) throw new Error(`no element matches "${selector}"`);
        return node;
      },
      qa: (selector) => Array.from(built.section.querySelectorAll(selector)),
      // The first call returns the entrance step, which already exists (the head and the
      // first cues play in it); a label given there names it.
      step: (opts) => {
        stepCalls += 1;
        if (stepCalls > 1) return timeline.step(opts);
        return opts && opts.label ? entrance.rename(opts.label) : entrance;
      },
      paint: timeline.paint,
      fact,
      color: D.color,
      util: D.util,
      kit: D.kit,
      dur: D.timeline.DUR,
    });
    try {
      if (def.setup) def.setup(ctx);
      if (built.headNodes.length) entrance.show(built.headNodes, { stagger: 80 });
      def.cues.forEach((cue, i) => {
        if (cue.step >= timeline.stepCount()) throw new Error(`cue "${cue.text}" wants step ${cue.step}, slide has ${timeline.stepCount()}`);
        timeline.stepHandle(cue.step).show(built.cueNodes[i], { at: cue.at ?? 200 + i * 80, rise: 0 });
      });
      const steps = timeline.seal();
      timeline.render(0, 0);
      return Object.freeze({ def, section: built.section, timeline, steps, total: steps[steps.length - 1].start + steps[steps.length - 1].dur });
    } catch (error) {
      built.section.remove();
      throw fail(`slide "${def.id}" setup failed: ${error.message}`);
    }
  };

  const color = (name) => {
    const value = getComputedStyle(document.documentElement).getPropertyValue(`--c-${name}`).trim();
    if (!value) throw fail(`unknown color role "${name}" (see core/tokens.css)`);
    return value;
  };

  // Seeded helpers so that "random" layouts are identical on every run and every capture.
  const rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const shuffled = (items, seed) => {
    const next = rng(seed);
    return items.map((item) => [next(), item]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]);
  };
  const util = Object.freeze({
    rng, range, shuffled,
    clamp: (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v)),
    lerp: (a, b, p) => a + (b - a) * p,
    svg: (tag, attrs = {}) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
      return node;
    },
  });

  Object.assign(D, {
    STAGE, LIMITS, flags, util, color,
    configure, addSources, addFacts, fact, register, storyboard, mount, fail, citeText, namedAs, plain,
  });
  // Live read-only views of the registries (Object.assign would copy a snapshot).
  const expose = (name, get) => Object.defineProperty(D, name, { get, enumerable: true });
  expose('meta', () => meta);
  expose('sources', () => sources);
  expose('facts', () => facts);
  expose('slides', () => slides);
  expose('errors', () => errors);
})();
