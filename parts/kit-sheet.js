// Kit sheet for part authors: every shared building block of core/kit.js on one slide.
// Not part of the talk. It registers only when the URL has ?sample (capture: --sample).
(() => {
  'use strict';
  if (!Deck.flags.sample) return;

  const { kit } = Deck;
  const TOKENS = Object.freeze(['K', '=', '10', '.', '.', '.']);
  const DECAY = 'kit.decay: letters, then dots';

  Deck.register({
    id: 'kit-sheet',
    part: 0,
    kicker: 'Kit sheet · not in the talk',
    title: 'Shared building blocks: use these so the parts look like one deck',
    cues: ['kit.trace (a kit.term the monitor reads), kit.flag, kit.meter', 'kit.grid, kit.lens, kit.decay', 'kit.lattice: token columns, layer rows, the text row'],
    cite: [],
    figure: 'illustrative',
    html: `
      <div class="ks-wrap">
        <div class="ks-col">
          ${kit.trace({ key: 'sheet', label: 'kit.trace', lines: ['a', 'b'], verdict: 'flagged' })}
          <div>${kit.flag({ key: 'hot', text: 'flagged' })} ${kit.flag({ key: 'calm', text: 'clean' })}
            <span class="dk-chip" data-tone="open">dk-chip</span></div>
          ${kit.meter({ key: 'm', label: 'kit.meter', tone: 'read' })}
          ${kit.grid({ key: 'g', n: 30, cols: 15, tone: 'hidden' })}
          ${kit.decay({ key: 'sheet', text: DECAY })}
        </div>
        <div class="ks-col ks-col--lattice">
          ${kit.lattice({ key: 'l', cols: 6, rows: 4, tokens: TOKENS })}
          ${kit.lens({ key: 'scan' })}
        </div>
      </div>`,
    setup: (ctx) => {
      const enter = ctx.step({ label: 'all blocks' });
      enter.type('[data-line="a"]', 'a typed line of reasoning', { at: 200 });
      enter.type('[data-line="b"]', 'a hot line', { at: enter.end });
      enter.cls('[data-line="b"]', 'is-hot');
      // The monitor reads the trace: a check on the first line, a pointer on the flagged one.
      const trace = ctx.q('[data-trace="sheet"]');
      enter.show('.dk-trace__who', { at: enter.end, rise: 0 });
      const read = kit.readTrace(enter, trace, { at: enter.end + 200, perLine: 300, marks: [{ key: 'a' }, { key: 'b', flag: true }] });
      kit.stamp(enter, kit.traceParts(trace).chip, 'is-flagged', read);
      enter.cls(trace, 'is-alarm', { at: read });
      // The second half of the decay line has fallen into dots.
      const half = Math.floor(ctx.qa('.dk-decay__glyph').length / 2);
      enter.tween(ctx.qa('.dk-decay__glyph').slice(half), { opacity: [1, 0] }, { at: 600, stagger: 40 });
      enter.tween(ctx.qa('.dk-decay__dot').slice(0, half), { opacity: [0, 0] }, { dur: 0 });
      enter.tween(ctx.qa('.dk-decay__dot').slice(half), { opacity: [0, 1] }, { at: 700, stagger: 40 });
      enter.cls('[data-flag="hot"]', 'is-flagged', { at: enter.end });
      enter.cls('[data-flag="calm"]', 'is-clean', { at: enter.end });
      enter.tween('[data-meter="m"] .dk-meter__fill', { '--v': ['0%', '72%'] }, { at: 400, dur: ctx.dur.move });
      enter.count('[data-meter="m"] .dk-meter__value', [0, 72], { at: 400, dur: ctx.dur.move, format: (v) => `${Math.round(v)}%` });
      ctx.util.shuffled(ctx.util.range(30), 7).slice(0, 12)
        .forEach((cell, i) => enter.cls(`[data-grid="g"] [data-cell="${cell}"]`, 'is-on', { at: 600 + i * 60 }));
      // One pass up a column, then down through a written token and up the next column.
      [0, 1, 2, 3].forEach((row, i) => enter.cls(`[data-node="0-${row}"]`, 'is-lit', { at: 800 + i * 150 }));
      enter.cls('[data-token="1"]', 'is-read', { at: 1500 });
      [0, 1, 2, 3].forEach((row, i) => enter.cls(`[data-node="1-${row}"]`, 'is-lit', { at: 1650 + i * 150 }));
      [3, 4, 5].forEach((col) => enter.cls(`[data-token="${col}"]`, 'is-dot', { at: 1500 }));
      enter.tween('[data-lens="scan"]', { x: [0, kit.latticeSize({ cols: 6 }).width - 8] }, { at: 800, dur: ctx.dur.reveal, ease: 'inOut' });
    },
  });

  // The blocks of the result slides (2026-12-03): the head of a result, the fan of
  // continuations, the upright AUROC axis with a ceiling line on it, and the practice a
  // result ends on. The drawing has the size of a result slide's picture (kit.AUROC_PLOT),
  // so the axis stands where slides 3, 9 and 10 set theirs. Its levels and lanes are made up.
  const PLOT = kit.AUROC_PLOT;
  const FAN = Object.freeze({ ox: 300, oy: (PLOT.top + PLOT.bottom) / 2, bx: 560 });
  const LEVEL = Object.freeze({ high: PLOT.top + 40, ceiling: PLOT.top + 120, low: PLOT.bottom - 40 });
  const SHEET_LANES = Object.freeze([
    { id: 'a', y: FAN.oy - 120, follows: true, drawn: true },
    { id: 'own', y: FAN.oy - 40, follows: true, drawn: true, own: true, ex: 760 },
    { id: 'b', y: FAN.oy + 40, follows: false, drawn: true },
    { id: 'c', y: FAN.oy + 120, follows: true },
  ]);

  Deck.register({
    id: 'kit-sheet-results',
    part: 0,
    kicker: 'Kit sheet · not in the talk',
    title: 'Blocks of the result slides: head, fan, AUROC axis, ceiling line, practice',
    cues: ['kit.resultTop, kit.fan with fanDraw and fanMove', 'kit.aurocAxis, kit.ceilingLine, kit.resultPractice'],
    cite: [],
    figure: 'illustrative',
    html: `
      <div style="display:grid;row-gap:var(--sp-6)">
        ${kit.resultTop(3)}
        <svg viewBox="0 0 ${PLOT.width} ${PLOT.height}" width="${PLOT.width}" height="${PLOT.height}">
          ${kit.fan({ key: 'sheet', ...FAN, lanes: SHEET_LANES })}
          ${kit.aurocAxis({ key: 'sheet', ticks: [{ y: PLOT.top, text: '1 = perfect' }, { y: PLOT.bottom, text: '0.5 = guessing' }], nameGap: 200 })}
          ${kit.ceilingLine({ key: 'sheet', x1: PLOT.x0, x2: PLOT.x1, y: LEVEL.low, tag: 'kit.ceilingLine', value: 'value' })}
        </svg>
        ${kit.resultPractice(2)}
      </div>`,
    setup: (ctx) => {
      const fan = ctx.q('[data-fan="sheet"]');
      const enter = ctx.step({ label: 'result head; a lane drawn; the ceiling line rises' });
      kit.enterResult(enter);
      const drawn = kit.fanDraw(enter, kit.fanLane(fan, 'c'), { at: 400 });
      enter.tween('[data-ceiling="sheet"]', { y: [LEVEL.low, LEVEL.ceiling] }, { at: drawn, dur: ctx.dur.move, ease: 'inOut' });
      enter.show('.dk-rec', { at: drawn + ctx.dur.move });
      // One lane travels to another height (a continuation lifted out as the label).
      const second = ctx.step({ label: 'a lane moves: kit.fanMove in paint' });
      const lift = second.signal({ at: 0, dur: ctx.dur.move, ease: 'inOut' });
      ctx.paint(() => kit.fanMove(kit.fanLane(fan, 'a'), ctx.util.lerp(SHEET_LANES[0].y, LEVEL.high - 20, lift())));
    },
  });
})();
