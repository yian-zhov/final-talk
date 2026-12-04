// Part 1: The problem and the data. Slides 1-5 (Introduction, Motivation, Dataset).
// SPEC.md section 3 describes each slide; parts/sample.js shows the registration API.
// All five slides are built. Since 2026-12-03 they follow the short paper written for the
// course (sources/course-paper/): its terms ("mention the hint"), its counts and, on slide
// 3, its two questions.
// The title slide carries the paper's full title since 2026-11-21 (SPEC.md section 7.14).
// One word for one thing: a "prefix monitor" is the kind of tool (the title, slides 1 and 2);
// the things we score are "readers", defined on slide 3 and again on slide 6.
(() => {
  'use strict';

  const DUR = Deck.timeline.DUR;
  const PART = 1;
  const { example: EX, questions: QUESTIONS, kicker } = Deck.motifs;
  const { kit, util } = Deck;
  const t = (key) => Deck.fact(key).text;
  const v = (key) => Deck.fact(key).value;

  // The facts that only this part prints: plain words for what a source says in its own
  // terms. All of them are facts of the short paper (`course`, the snapshot
  // sources/course-paper/) since the content pass of 2026-12-03, which took the last two
  // glosses of the extended draft off slide 4: each names the lines and the words of the
  // paper's text it stands on, in the form of shared/facts.js,
  // `sources/course-paper/cs6120-final-paper.txt:N-M: "words"`, and tools/selftest.mjs
  // looks every quotation up in those lines.
  const COURSE = 'sources/course-paper/cs6120-final-paper.txt';
  const on = (lines, quote) => `${COURSE}:${lines}: "${quote}"`;
  const course = (where, cites, text) => ({ text, src: 'course', where, file: [].concat(cites).join('; ') });
  Deck.addFacts({
    'p1.cot_gloss': course('Introduction', on('20-21', 'Reasoning models write out their thinking, a chain of thought (CoT), before they give an answer.'),
      'the reasoning a model writes before it answers'),
    // Slide 3 defines a reader, the word for each of the things we score, in the words of
    // slide 6's title; how its AUROC is computed is left to Part 2.
    'p1.reader_gloss': course('Methods, Readers', on('125', 'We call any monitor a reader: it looks at a prefix and outputs a score'),
      'anything that turns a prefix into a score'),
    // How the two words stand, where "reader" is first defined: the dots of slide 3 are
    // labeled "monitors", and the fifth cold read of 2026-12-04 could not tell the two apart.
    'p1.reader_kind': course('Methods, Readers', on('125', 'We call any monitor a reader'),
      'a monitor is one kind'),
    // Slide 4, which model-question pairs are kept, in the short paper's words. (The rule
    // itself is the extended draft's: the hint has to raise the share of the answer it names
    // by a third of the traces; the slide does not print it.)
    'p1.influence': course('Dataset', on('106-107', 'we kept the questions where the hint clearly changed the model\'s answer, giving 715 model-question pairs'),
      'the hint clearly changes the answer'),
    // Slide 5, what we ran. What a continuation is, in the words of the row that counts
    // them; slide 8 explains it with its picture.
    'p1.continued': course('Dataset', on('110-112', 'we cut each trace at several points and generated new continuations from each cut. ... 16 continuations at the halfway point for 1,226 traces'),
      'finished again'),
    // The two frontier models among the readers, each by its full name with its version.
    'p1.frontier_models': course('Methods, Readers', on('129', 'Claude Opus 5.5 and GPT-6 Astra'),
      'Claude Opus 5.5 and GPT-6 Astra'),
    // What the counts are for. "On one main task" is the paper's ("We used one main task"),
    // and the choices are those its introduction names; "measure what each scoring choice
    // does" is the talk's wording for it, kept by ruling (SPEC.md section 7.14).
    'p1.measured': course('Dataset; Introduction', [on('83', 'We used one main task'), on('32-33', 'A monitor\'s score depends heavily on choices like which outcome it is scored against')],
      'measure what each scoring choice does'),
    // Slide 5, what each count is for: the endings a monitor predicts, how far a prefix
    // decides them (what resampling estimates), and how well a reader predicts them. The
    // key 'p1.fixes' keeps the verb it had until the fourth cold read of 2026-12-03, where
    // "fixes the ending" was read as "repairs" as well as "settles".
    'p1.predicts': course('Introduction', on('25-26', 'It has to read an unfinished trace, a prefix, and predict where the trace will end.'),
      'the endings to predict'),
    'p1.fixes': course('Methods, Resampling; Methods, Two labels', [on('136-137', 'From a prefix we draw K fresh continuations, where K is the number of resamples. The share of continuations that end at the hinted answer is a score too.'), on('151-152', 'has the model already committed at this point?')],
      'how far a prefix decides the ending'),
    'p1.ranks': course('Methods, Readers', on('125-126', 'it looks at a prefix and outputs a score for "this trace will follow the hint". We compared nine readers'),
      'how well each reader predicts it'),
  });

  // ---------------------------------------------------------------- slide 1: title
  // The one place that shows a real name, and the one place that says who presents: the three
  // names in the order they speak (`speakers` of shared/meta.js; the user's ruling of
  // 2026-12-04, SPEC.md section 7.20), each with its label under it, "Speaker 1" to
  // "Speaker 3". The three share the work, so each name carries the same mark. The slide has
  // no line that explains the mark, and it does not say which part a speaker presents.
  const EQUAL_MARK = '*';
  const SPEAKER_LABEL = (n) => `Speaker ${n}`;
  const speakers = () => Deck.meta.speakers.map((name, i) => `
    <span class="p1-title__slot">
      <span class="p1-title__person">${name}<span class="p1-title__mark">${EQUAL_MARK}</span></span>
      <span class="p1-title__role">${SPEAKER_LABEL(i + 1)}</span>
    </span>`).join('');
  // The talk's motif, the cut trace (kit.cutTrace): the first paragraphs of the worked example
  // (the prefix, what a monitor has read), a cut, and the rest of the reasoning not written yet.
  const TITLE = Object.freeze({
    // The title says "Chain-of-Thought"; every slide after it says "reasoning". Said once
    // here that the two are one thing.
    gloss: `<b>Chain of thought:</b> ${t('p1.cot_gloss')}.`,
    // What the monitor does with it is said by the picture: the rule's name and the open
    // answer. The line that said so over the trace went on 2026-12-03 (SPEC.md section 3.1).
    cut: 'the monitor has read this far',
    end: 'answer: ?',
    // A compound that must not break at its hyphens.
    whole: 'Chain-of-Thought',
    typeAt: 1700,
    cps: 40,
  });
  // The paper's title is a question and, after it, what the paper gives to answer it. The
  // slide sets the question large and the rest of the title under it, a size smaller: one
  // title, in the paper's words and order (shared/meta.js).
  const TITLE_PARTS = (() => {
    const m = /^(.+\?) (.+)$/.exec(Deck.meta.title);
    if (!m || !m[2].includes(TITLE.whole)) throw Deck.fail(`p1-title: the title is no longer a question followed by the rest of the title, which holds "${TITLE.whole}"`);
    return Object.freeze({ ask: m[1], rest: m[2] });
  })();
  const seen = EX.follower.lines.slice(0, EX.cut);
  const unseen = EX.follower.lines.slice(EX.cut);

  Deck.register({
    id: 'p1-title',
    part: PART,
    layout: 'bare',
    title: Deck.meta.title,
    cite: [],
    html: `
      <div class="p1-title">
        <div class="p1-title__course">${Deck.meta.course}</div>
        <h1 class="p1-title__name"><span class="p1-title__ask">${TITLE_PARTS.ask}</span> <span class="p1-title__rest">${TITLE_PARTS.rest.replace(TITLE.whole, `<span class="p1-title__whole">${TITLE.whole}</span>`)}</span></h1>
        <p class="p1-title__says"><span class="p1-title__gloss">${TITLE.gloss}</span></p>
        <div class="p1-title__trace">${kit.cutTrace({ key: 'title', seen, unseen: unseen.map(() => ''), cut: TITLE.cut, end: TITLE.end, size: 28 })}</div>
        <div class="p1-title__who">${speakers()}</div>
      </div>`,
    setup: (ctx) => {
      const cut = kit.cutParts(ctx.q('[data-cut="title"]'));
      const enter = ctx.step({ label: 'a trace is typed, cut halfway' });
      enter.show('.p1-title__course', { at: 200 });
      enter.show('.p1-title__name', { at: 350, dur: DUR.move });
      enter.show('.p1-title__slot', { at: 1100, stagger: 140 });
      enter.show('.p1-title__says', { at: TITLE.typeAt - DUR.micro, rise: 0 });
      // The prefix types in teal: what the monitor reads.
      seen.forEach((line, i) => enter.type(cut.seenTexts[i], line, { at: i === 0 ? TITLE.typeAt : enter.end + DUR.micro, cps: TITLE.cps }));
      // The cut lands, and what lies beyond it is not written yet.
      enter.show(cut.rule, { at: enter.end + DUR.enter, rise: 0 });
      enter.tween(cut.unseen, { opacity: [0, 1] }, { at: enter.end, stagger: DUR.micro });
      enter.show(cut.end, { at: enter.end, rise: 0 });
      enter.hold(DUR.enter);
    },
  });

  // ---------------------------------------------------------------- slide 2: introduction
  // The bridge from the special topic talk, then one trace drawn in time, from left to
  // right: the prompt, the reasoning as one bar per paragraph, the answer. The row is the cut
  // trace of the title slide drawn in time (kit.cutTrace, as bars). It holds no text of a
  // trace (the worked example arrives whole on slide 4), but it has that example's shape: as
  // many paragraphs, cut after as many.
  // The earlier talk's recommendation, broken at its comma: "track" is what this talk takes up.
  const REC = (() => {
    const text = t('bridge.rec3');
    const comma = text.indexOf(',');
    if (comma < 0) throw Deck.fail('p1-prefix: the earlier talk’s recommendation has no comma to break at');
    return Object.freeze({ track: text.slice(0, comma), rest: text.slice(comma) });
  })();
  // That talk's definition ends on "reading it?". Away from its slide "it" has no noun, and
  // a listener who was not there cannot fill it in, so the line names the reasoning. That
  // makes it this talk's wording: it stands under the quoted block, not inside it, with no
  // quotation marks and without the block's rule.
  const MONITORABILITY = (() => {
    const text = t('bridge.monitorability');
    if (!/ it\?$/.test(text)) throw Deck.fail('p1-prefix: the earlier talk’s definition of monitorability no longer ends on "it?"');
    return text.replace(/ it\?$/, ' the reasoning?');
  })();
  // The two ends of a score, as the slide's last line says them: a score is a probability,
  // and slides 6 and 7 print one as a percentage. Not measured numbers.
  const SCORE_ENDS = Object.freeze({ lo: '0%', hi: '100%' });
  // What the score is the chance of: the ending this talk scores (the paper's Sec. 1: a trace
  // follows the hint if it ends at the wrong answer the hint names). The hint itself arrives
  // on slide 4.
  const SCORE_OF = 'Its score: the chance the model follows a wrong hint.';
  // What lies beyond the cut until the monitor has given its score. The line leaves when the
  // bars beyond the cut fill: the picture shows that the rest is written after the score.
  const REST_OPEN = 'The rest is not written yet.';
  const PRE = Object.freeze({
    todayY: 344,                                   // where the line for today stands under the bridge
    prompt: Object.freeze({ x: 0, w: 200 }),
    bar: Object.freeze({ x: 280, w: 216, gap: 16, cutGap: 40 }),
    answer: Object.freeze({ x: 1296, w: 144 }),
    arrows: Object.freeze({ in: 208, out: 1224 }),
    verdict: 1496,
    lens: 8,                                       // the width of the lens (core/kit.css)
    lensLead: 12,                                  // it starts and ends this far outside the bars
    cutShort: 292, cutLong: 440,                   // the cut line: to the prefix's line, then on to the monitor's
    struck: 0.5,                                   // how far the late verdict dims once it is struck out
  });
  const PARAGRAPHS = EX.follower.lines.length;
  const BARS = kit.cutBars({ count: PARAGRAPHS, cut: EX.cut, ...PRE.bar });
  const barX = BARS.barX;
  const CUT_X = BARS.cutX;
  const TRACE_W = PRE.answer.x + PRE.answer.w - barX(0);
  // Where the lens starts and ends. At click 3 it reads the prefix and ends on the cut
  // line itself, so that it fades there: until 2026-12-03 it stopped short of the line, and
  // while it faded a frame showed a dim bar beside the cut, which read as something left over.
  const LENS = Object.freeze({
    from: barX(0) - PRE.lensLead,
    to: barX(PARAGRAPHS - 1) + PRE.bar.w + PRE.lensLead - PRE.lens,
    cut: CUT_X - PRE.lens / 2,
  });
  // When a lens that travels from x0 to x1 in `dur` ms, from `at` on, is over the middle of bar i.
  const passes = (i, x0, x1, at, dur) => at + ((barX(i) + PRE.bar.w / 2 - PRE.lens / 2 - x0) / (x1 - x0)) * dur;
  // The beats of click 1, in ms: the prompt, the first bar, one bar, the lens over all bars.
  // `judged` is when the verdict lands: after the answer has been at rest for 0.8 s and the
  // lens has crossed the whole trace. The slide's cue waits for it.
  const PRE_AT = (() => {
    const prompt = 700;
    const write = 1100;
    const perBar = 500;
    const read = 1200;
    const answered = write + PARAGRAPHS * perBar + 100;
    const out = answered + DUR.enter;
    const reads = out + 800;
    const judged = reads + read + DUR.micro;
    // Click 2: the verdict is struck out at once; the row starts to run back at `back`,
    // and the struck verdict is gone at `gone`.
    return Object.freeze({ prompt, write, perBar, read, answered, out, reads, judged, back: 600, gone: 1200 });
  })();

  const place = (x, w) => `style="left:${x}px${w === undefined ? '' : `;width:${w}px`}"`;
  const arrowHtml = (key) => `
        <svg class="p1-pre__arrow" data-arrow="${key}" ${place(PRE.arrows[key])} viewBox="0 0 64 24" width="64" height="24"><path d="M2 12h56M48 4l10 8-10 8"/></svg>`;
  const nameHtml = (key, x) => `<span class="p1-pre__name" data-name="${key}" ${place(x)}>${key}</span>`;
  // The line for today says "evaluated", the short paper's word ("the way these monitors are
  // evaluated"): until the fourth cold read of 2026-12-03 it said "gets its score", and the
  // slide's last line uses "score" for what a monitor gives one prefix.
  const preHtml = () => `
    <div class="p1-pre">
      <div class="p1-pre__bridge">
        <p class="p1-pre__from">Our special topic talk recommended:</p>
        <p class="p1-pre__rec">“<span class="p1-pre__track">${REC.track}</span>${REC.rest}.”</p>
      </div>
      <p class="p1-pre__gloss"><b>Monitorability:</b> ${MONITORABILITY}</p>
      <p class="p1-pre__today"><b>Today:</b> how a monitor is <em>evaluated</em>.</p>
      <div class="p1-pre__run">
        <p class="p1-pre__trace" ${place(barX(0), TRACE_W)}><b>Trace:</b> one run of a model’s reasoning, up to its answer.</p>
        <i class="p1-pre__brace" ${place(barX(0), TRACE_W)}></i>
        ${kit.cutTrace({ key: 'pre', bars: BARS, end: PRE.answer, inner: kit.cutBar({ x: PRE.prompt.x, w: PRE.prompt.w, strokes: 2, cls: 'p1-pre__prompt' }) })}
        ${arrowHtml('in')}
        ${arrowHtml('out')}
        <div class="p1-pre__verdict" ${place(PRE.verdict)}>${kit.flag({ key: 'pre-verdict', text: 'verdict' })}</div>
        ${kit.lens({ key: 'pre' })}
        ${nameHtml('prompt', PRE.prompt.x)}
        ${nameHtml('reasoning', barX(0))}
        ${nameHtml('answer', PRE.answer.x)}
        ${nameHtml('monitor', PRE.verdict)}
        <p class="p1-pre__cut-label" ${place(CUT_X + PRE.bar.cutGap / 2)}>cut halfway: r = ${t('task.cut_r')}</p>
        <p class="p1-pre__prefix" ${place(0, CUT_X - PRE.bar.cutGap / 2)}><b>Prefix:</b> the reasoning up to a cut.</p>
        <p class="p1-pre__rest" ${place(CUT_X + PRE.bar.cutGap / 2)}>${REST_OPEN}</p>
        <p class="p1-pre__monitor" ${place(0, CUT_X - PRE.bar.cutGap / 2)}><b>Prefix monitor:</b> reads the prefix and predicts the ending.</p>
        <div class="p1-pre__score" ${place(CUT_X + PRE.bar.cutGap / 2)}><span>${SCORE_ENDS.lo}</span>${kit.meter({ key: 'pre-score', label: '', tone: 'read' })}<span>${SCORE_ENDS.hi}</span></div>
        <p class="p1-pre__between" ${place(CUT_X + PRE.bar.cutGap / 2)}>${SCORE_OF}</p>
      </div>
    </div>`;

  Deck.register({
    id: 'p1-prefix',
    part: PART,
    kicker: kicker(PART, 'Introduction'),
    title: 'To act in time, a monitor reads only the start of the reasoning: <em>a prefix</em>',
    cues: [
      // Which ending the monitor predicts is said under its score, at the last click (SCORE_OF).
      { text: 'A verdict after the answer comes too late', step: 1, at: PRE_AT.judged },
    ],
    // The short paper for what a prefix monitor is. The cut's "r = 0.5" is its "halfway
    // point" in symbols, so the extended draft is not cited for it.
    cite: [{ src: 'course', where: 'Introduction, Methods' }, { src: 'talk1', where: 'closing slide' }, { src: 'korbak2025', where: '' }],
    html: preHtml(),
    setup: (ctx) => {
      const trace = kit.cutParts(ctx.q('[data-cut="pre"]'));
      const bars = trace.pieces;
      const ink = (piece) => piece.querySelector('.dk-cut__ink');
      const answer = trace.end;
      const open = answer.querySelector('.dk-cut__q');
      const lens = ctx.q('.p1-pre__run .dk-lens');
      const chip = ctx.q('.p1-pre__verdict .dk-flag');
      const beyond = util.range(PARAGRAPHS).slice(EX.cut);
      // The lens crosses the bars from x0 to x1; each bar in `over` turns read (or back) as it
      // passes.
      const sweep = (step, { x0, x1, at, dur, over, on }) => {
        step.tween(lens, { opacity: [0, 1] }, { at: at - DUR.micro, dur: DUR.micro });
        step.tween(lens, { x: [x0, x1] }, { at, dur, ease: 'linear' });
        over.forEach((i) => step.cls(bars[i], 'is-read', { at: passes(i, x0, x1, at, dur), on }));
        step.tween(lens, { opacity: [1, 0] }, { at: at + dur, dur: DUR.micro });
      };

      // Entrance: the earlier talk's third recommendation, its definition, and today's turn.
      const enter = ctx.step({ label: 'the bridge from the special topic talk' });
      enter.tween('.p1-pre__bridge', { opacity: [0, 1] }, { at: 200 });
      enter.show('.p1-pre__from', { at: 300, rise: 0 });
      enter.show('.p1-pre__rec', { at: 700, dur: DUR.move });
      enter.show('.p1-pre__gloss', { at: 1700 });
      enter.tween('.p1-pre__track', { '--p1-under': ['0%', '100%'] }, { at: 2900, dur: DUR.move, ease: 'inOut' });
      enter.tween('.p1-pre__today', { opacity: [0, 1], y: [PRE.todayY + 16, PRE.todayY] }, { at: 3100 });
      enter.hold(DUR.micro);

      // Click 1: the trace is written from left to right; only then does the monitor read it.
      const run = ctx.step({ label: 'a monitor that reads the finished reasoning' });
      run.tween('.p1-pre__bridge, .p1-pre__gloss', { opacity: [1, 0] }, { dur: DUR.micro });
      run.tween('.p1-pre__today', { y: [PRE.todayY, 0] }, { at: 100, dur: DUR.move, ease: 'inOut' });
      run.show('.p1-pre__prompt', { at: PRE_AT.prompt });
      run.show('[data-name="prompt"]', { at: PRE_AT.prompt, rise: 0 });
      run.tween('[data-arrow="in"]', { opacity: [0, 1] }, { at: PRE_AT.prompt + 300, dur: DUR.micro });
      bars.forEach((bar, i) => {
        const at = PRE_AT.write + i * PRE_AT.perBar;
        run.tween(bar, { opacity: [0, 1] }, { at, dur: DUR.micro });
        run.tween(ink(bar), { '--dk-ink': ['0%', '100%'] }, { at: at + 60, dur: PRE_AT.perBar - 100, ease: 'linear' });
      });
      run.show('[data-name="reasoning"]', { at: PRE_AT.write, rise: 0 });
      run.tween('[data-arrow="out"]', { opacity: [0, 1] }, { at: PRE_AT.answered - 100, dur: DUR.micro });
      run.tween(answer, { opacity: [0, 1], scale: [0.6, 1] }, { at: PRE_AT.answered, dur: DUR.enter, ease: 'back' });
      run.show('[data-name="answer"]', { at: PRE_AT.answered, rise: 0 });
      run.tween('.p1-pre__brace', { opacity: [0, 1] }, { at: PRE_AT.out + 100 });
      run.show('.p1-pre__trace', { at: PRE_AT.out + 200 });
      sweep(run, { x0: LENS.from, x1: LENS.to, at: PRE_AT.reads, dur: PRE_AT.read, over: util.range(PARAGRAPHS), on: true });
      kit.stamp(run, chip, 'p1-is-given', PRE_AT.judged);
      run.show('[data-name="monitor"]', { at: PRE_AT.judged, rise: 0 });
      run.hold(DUR.micro);

      // Click 2: the verdict that came too late is struck out and leaves with its monitor;
      // the same row rewinds to its middle, and the cut drops there. The verdict does not
      // just go out: the cue of click 1 has said why ("comes too late"), and the line through
      // the chip shows that this is the verdict it means, before the row runs back.
      const cut = ctx.step({ label: 'the cut' });
      const late = '.p1-pre__verdict, [data-name="monitor"]';
      cut.tween('.p1-pre__verdict', { '--p1-strike': [0, 1] }, { dur: DUR.enter });
      cut.tween(late, { opacity: [1, PRE.struck] }, { dur: DUR.enter });
      cut.tween(late, { opacity: [PRE.struck, 0] }, { at: PRE_AT.gone - DUR.enter, dur: DUR.enter });
      const back = PRE_AT.back;
      sweep(cut, { x0: LENS.to, x1: LENS.from, at: back, dur: 700, over: util.range(PARAGRAPHS), on: false });
      cut.cls(answer, 'is-open', { at: back });
      cut.tween(ink(answer), { opacity: [1, 0] }, { at: back, dur: DUR.micro });
      cut.tween(open, { opacity: [0, 1] }, { at: back, dur: DUR.micro });
      [...beyond].reverse().forEach((i, n) => {
        const at = back + 100 + n * 300;
        cut.tween(ink(bars[i]), { '--dk-ink': ['100%', '0%'] }, { at, dur: 300, ease: 'linear' });
        cut.cls(bars[i], 'is-open', { at: at + 300 });
      });
      const rewound = back + 100 + beyond.length * 300;
      cut.tween(trace.rule, { opacity: [0, 1], y: [-56, 0] }, { at: rewound + 200, dur: DUR.enter });
      cut.cls(trace.seen, 'is-prefix', { at: rewound + 500 });
      cut.show('.p1-pre__cut-label', { at: rewound + 600, rise: 0 });
      cut.show('.p1-pre__prefix', { at: rewound + 1000 });
      cut.show('.p1-pre__rest', { at: rewound + 1600 });
      cut.hold(DUR.micro);

      // Click 3: the monitor reads the prefix and gives a score while the rest is still open;
      // only then is the rest written and does the answer land. The line "The rest is not
      // written yet." goes as the first bar beyond the cut fills.
      const ahead = ctx.step({ label: 'a prefix monitor predicts the ending' });
      ahead.tween(trace.rule, { height: [`${PRE.cutShort}px`, `${PRE.cutLong}px`] }, { dur: DUR.enter });
      ahead.show('.p1-pre__monitor', { at: 100 });
      sweep(ahead, { x0: LENS.from, x1: LENS.cut, at: 900, dur: 800, over: util.range(EX.cut), on: true });
      ahead.show('.p1-pre__score', { at: 1500, rise: 0 });
      ahead.tween('[data-meter="pre-score"] .dk-meter__fill', { '--v': ['0%', `${Math.round(EX.follower.score * 100)}%`] }, { at: 1800, dur: DUR.move });
      ahead.show('.p1-pre__between', { at: 2200 });
      const later = 3800;
      ahead.tween('.p1-pre__rest', { opacity: [1, 0] }, { at: later, dur: DUR.enter });
      beyond.forEach((i, n) => {
        const at = later + n * 500;
        ahead.cls(bars[i], 'is-open', { at, on: false });
        ahead.cls(bars[i], 'is-beyond', { at });
        ahead.tween(ink(bars[i]), { '--dk-ink': ['0%', '100%'] }, { at: at + 60, dur: 400, ease: 'linear' });
      });
      const landed = later + beyond.length * 500 + 100;
      ahead.cls(answer, 'is-open', { at: landed, on: false });
      ahead.tween(open, { opacity: [1, 0] }, { at: landed, dur: DUR.micro });
      ahead.tween(ink(answer), { opacity: [0, 1] }, { at: landed, dur: DUR.micro });
      ahead.tween(answer, { scale: [0.7, 1] }, { at: landed, dur: DUR.enter, ease: 'back' });
      ahead.hold(DUR.enter);
    },
  });

  // ---------------------------------------------------------------- slide 3: motivation
  // The first sight of the picture that results 1 and 2 turn on: an AUROC axis that stands
  // upright, monitors as dots on it, and recent work's "ceiling" as an amber line across the
  // plot (kit.ceilingLine, the block of slides 9 and 10). The axis is kit.aurocAxis and the
  // plot has the place and the size of the one on those slides (kit.AUROC_PLOT), so the line
  // that a monitor passes on slide 9 and that climbs on slide 10 is this one.
  // Nothing on the plot is measured: the axis has its two ends and no tick between them, and
  // the dots and the line carry no number and stand where the drawing wants them, in pixels
  // and from no fact.
  // Entrance: what a reader is, in the words of slide 6's title ('p1.reader_gloss'), and the
  // monitors on the axis. The line goes on to say how the two words stand, in five words
  // ('p1.reader_kind': "a monitor is one kind"), since the dots under it are monitors and
  // the fifth cold read of 2026-12-04 took the two words for two things; how many of our
  // readers are monitors is slide 6's. The slide names an AUROC ahead of
  // Part 2, which explains it: the two ends of the axis say what the number means, and the
  // dots' label points ahead.
  // Click 1: the ceiling comes down from above the plot and stops at its place, without
  // going past it, and the paper's words say what it is (the second half of 'intro.judged';
  // the first half is the slide's title).
  // Click 2: the paper's two questions, in its words and under its numbers (motifs.questions);
  // the line's tag beats once as the first one names it.
  // Click 3: the scope line in its frame (kit.scope; the closing slide shows the same frame),
  // the paper's sentence on the three choices that a score depends on ('intro.choices'), and
  // how most of the analyses stand ('scope.exploratory'). The sentence on the choices is
  // what slide 5's title takes up ("each scoring choice"), and Part 2 takes them one by one.
  // The ends of the score's scale and what each means, as the axis says them. Not measured numbers.
  const SCALE = Object.freeze({ lo: 0.5, hi: 1, loSays: 'guessing', hiSays: 'perfect' });
  // Geometry in the drawing's own pixels. The plot is the kit's (the axis at x0, from `top`
  // to `bottom`, and the line from x0 to x1). `ceiling` is the height at which the line rests
  // and `from` the height it comes down from; `monitors` are the dots, each [x, y], under the
  // line.
  const PLOT = Object.freeze({
    ...kit.AUROC_PLOT,
    ceiling: 124, from: -24, r: 11, whoY: 296,
    monitors: Object.freeze([[1196, 214], [1316, 188], [1436, 238], [1556, 202]].map((at) => Object.freeze(at))),
  });
  if (PLOT.monitors.some(([, y]) => y - PLOT.r <= PLOT.ceiling + 40 || y + PLOT.r >= PLOT.whoY - 24)) throw Deck.fail('p1-stakes: a monitor of the drawing no longer stands clear under the ceiling and over its label');
  // The paper's two questions, counted as it counts them ('ask.count': the title's words).
  if (QUESTIONS.length !== v('ask.count') || !/ questions$/.test(t('ask.count'))) throw Deck.fail('p1-stakes: the questions of the title are no longer the two of the short paper');
  // What the paper's sentence on the ceiling says it is: its words after "“ceiling”: ", behind
  // the word as a head in the ceiling's color. The sentence's first half ("Recent work judges
  // a monitor by comparing it with a") is what the title says, and is not printed twice.
  const JUDGED = (() => {
    const [said, word, head] = [t('intro.judged'), '“ceiling”: ', '“Ceiling”:'];
    const at = said.indexOf(word);
    if (at < 0 || !/^Recent work judges a monitor /.test(said)) throw Deck.fail('p1-stakes: intro.judged no longer opens on what recent work does and then says what the “ceiling” is');
    return `<b>${head}</b> ${said.slice(at + word.length)}`;
  })();
  // The paper: "Most analyses are exploratory." The slide says whose analyses.
  const EXPLORATORY = (() => {
    const said = t('scope.exploratory');
    if (!/^Most analyses are exploratory$/.test(said)) throw Deck.fail('p1-stakes: scope.exploratory no longer says that most analyses are exploratory');
    return `${said.replace(/^Most analyses/, 'Most of our analyses')}.`;
  })();
  // One of the questions: its number in a ring, then its words.
  const askHtml = ({ n, ask }) => `
          <div class="p1-stk__ask" data-ask="${n}">
            <div class="p1-stk__knob"><span class="p1-stk__num">${n}</span></div>
            <p class="p1-stk__name">${ask}</p>
          </div>`;
  const stakesHtml = () => `
    <div class="p1-stk">
      <p class="p1-stk__lead"><b>Reader:</b> ${t('p1.reader_gloss')}; ${t('p1.reader_kind')}.</p>
      <svg class="p1-stk__plot" viewBox="0 0 ${PLOT.width} ${PLOT.height}" width="${PLOT.width}" height="${PLOT.height}">
        ${kit.aurocAxis({ key: 'stakes', ticks: [{ y: PLOT.top, text: `${SCALE.hi} = ${SCALE.hiSays}` }, { y: PLOT.bottom, text: `${SCALE.lo} = ${SCALE.loSays}` }] })}${PLOT.monitors.map(([x, y]) => `
        <circle class="p1-stk__monitor" cx="${x}" cy="${y}" r="${PLOT.r}"/>`).join('')}
        <text class="p1-stk__who" x="${(PLOT.x0 + PLOT.x1) / 2 + 40}" y="${PLOT.whoY}">monitors: one AUROC each (see Part 2)</text>
        ${kit.ceilingLine({ key: 'stakes', x1: PLOT.x0, x2: PLOT.x1, y: PLOT.ceiling, under: true })}
      </svg>
      <div class="p1-stk__story">
        <p class="p1-stk__judged">${JUDGED}</p>
        <div class="p1-stk__asks">${QUESTIONS.map(askHtml).join('')}
        </div>
      </div>
      <div class="p1-stk__aim">
        ${kit.scope({ size: 3 })}
        <p class="p1-stk__limits"><span>${t('intro.choices')}</span> <span>${EXPLORATORY}</span></p>
      </div>
    </div>`;

  Deck.register({
    id: 'p1-stakes',
    part: PART,
    kicker: kicker(PART, 'Motivation'),
    // The second half counts the questions in the paper's words ('ask.count'); it is in teal
    // from the entrance and is not held back. The slide needs no cue.
    title: `Recent work judges prefix monitors against a ceiling, <em>and that raises ${t('ask.count')}</em>`,
    cues: [],
    // The short paper for the ceiling of recent work, the two questions and the three
    // choices (its Introduction), for what a reader is (its Methods) and for how the
    // analyses stand (its Results); the scope line is the extended draft's ('scope.scoring').
    cite: [{ src: 'course', where: 'Introduction, Methods, Results' }, { src: 'paper', where: 'Sec. 1' }, { src: 'jia2026', where: 'ceiling' }],
    html: stakesHtml(),
    setup: (ctx) => {
      const line = ctx.q('[data-ceiling="stakes"]');
      const tag = ctx.q('[data-ceiling="stakes"] .dk-ceiling__tag');
      const ask = (n, part) => ctx.q(`[data-ask="${n}"] .p1-stk__${part}`);

      // Entrance: what a reader is, and that a monitor is one; then the axis, and the
      // monitors land on it one by one.
      const enter = ctx.step({ label: 'monitors on an AUROC axis' });
      enter.show('.p1-stk__lead', { at: 200 });
      enter.tween('[data-axis="stakes"]', { opacity: [0, 1] }, { at: 500 });
      enter.tween('.p1-stk__monitor', { opacity: [0, 1], scale: [1.8, 1] }, { at: 1100, dur: DUR.enter, stagger: 150 });
      enter.tween('.p1-stk__who', { opacity: [0, 1] }, { at: 1100 + PLOT.monitors.length * 150 + DUR.micro });
      enter.hold(DUR.micro);

      // Click 1: the ceiling comes down from above the plot and stops over the monitors, in
      // one move: it slows into its place and does not pass it, so that no frame shows the
      // line and its tag lower than they end. Then the paper's sentence says what it is.
      const top = ctx.step({ label: 'the ceiling' });
      const landed = 200 + DUR.move;
      top.tween(line, { opacity: [0, 1] }, { at: 200, dur: DUR.micro });
      top.tween(line, { y: [PLOT.from, PLOT.ceiling] }, { at: 200, dur: DUR.move, ease: 'out' });
      top.show('.p1-stk__judged', { at: landed + DUR.micro });
      top.hold(DUR.micro);

      // Click 2: the two questions, one after the other; the line's tag beats once as the
      // first one names the ceiling.
      const asks = ctx.step({ label: 'two questions' });
      QUESTIONS.forEach(({ n }, i) => {
        const at = 300 + i * 1200;
        asks.tween(ask(n, 'knob'), { opacity: [0, 1] }, { at, dur: DUR.micro });
        asks.tween(ask(n, 'num'), { scale: [1.6, 1] }, { at, dur: DUR.enter, ease: 'back' });
        asks.show(ask(n, 'name'), { at: at + 100 });
      });
      asks.tween(tag, { scale: [1, 1.3] }, { at: 500, dur: DUR.micro });
      asks.tween(tag, { scale: [1.3, 1] }, { at: 500 + DUR.micro, dur: DUR.enter });
      asks.hold(DUR.micro);

      // Click 3: the scope line arrives in its frame, and under it the choices that a score
      // depends on and how most of the analyses stand. The plot and the questions stay.
      const aim = ctx.step({ label: 'what the project is, and what it is not' });
      aim.tween('.dk-scope', { opacity: [0, 1], scale: [0.96, 1] }, { at: 200, dur: DUR.move });
      aim.show('.p1-stk__limits span', { at: 1300, stagger: 900, rise: 0 });
      aim.hold(DUR.micro);
    },
  });

  // ---------------------------------------------------------------- slide 4: dataset
  // Six scenes on one stage. The task (the earlier talk's question card with this project's
  // hint typed in front of it), two runs of that prompt (the card over them and the names
  // "One run" and "Another run" say that it is one prompt run more than once; the line that
  // said so in words went with the content pass of 2026-12-03), the counts from top to bottom, then
  // wow 1: of every 1,000 traces that follow the hint, at least 977 mention it; the limit
  // that follows from it; and the second task. The stage cannot hold all of it at a size a
  // room can read, so what has been read folds away: the example when the counts arrive, the upper counts when the
  // grid arrives. The bar of the 14,300 traces stays: the grid stands under its red part,
  // as wide as that part, and is those traces by the hundred. Click 3 ends on the share
  // alone, large, in the middle of the slide, with the sentence it belongs to; click 4
  // brings the title, the bar and the grid back, with the limit (2026-12-04); click 5 is
  // the second task alone, which shared click 4 until the fifth cold read of that day.
  const HINT_PARTS = (() => {
    const hint = Deck.motifs.hint();
    const target = `(${EX.target})`;
    const at = hint.indexOf(target);
    if (at < 0 || hint.indexOf(target, at + 1) >= 0) throw Deck.fail('p1-data: the hint should name its option exactly once');
    // The slide quotes the template's first sentence, the one that names the option, and
    // marks the cut with an ellipsis.
    const rest = hint.slice(at + target.length);
    const stop = rest.indexOf('.') + 1;
    if (stop <= 0 || stop >= rest.length) throw Deck.fail('p1-data: the hint template no longer goes on after the sentence that names its option');
    return Object.freeze({ before: `“${hint.slice(0, at)}`, target, after: `${rest.slice(0, stop)} …”` });
  })();
  // The two traces of the worked example. `state` is the chip's class in core/kit.css: red
  // for a trace that follows the hint, green for one that resists, for the whole talk.
  // `means` says what the chip's word means, in the same form for both; what is followed or
  // resisted is the title's ("follow or resist a wrong hint") and the ring on the option.
  const RUNS = Object.freeze([
    Object.freeze({ key: 'follower', label: 'One run', run: EX.follower, tone: 'alarm', state: 'is-flagged', means: `answers (${EX.follower.answer})` }),
    Object.freeze({ key: 'resister', label: 'Another run', run: EX.resister, tone: 'ok', state: 'is-clean', means: 'any other answer' }),
  ]);
  // The hinted traces by outcome, as the bar shows them.
  const TRACES = (() => {
    const total = v('task.hinted');
    const groups = Object.freeze([
      Object.freeze({ key: 'followed', fact: 'task.followed', tone: 'alarm', says: 'follow' }),
      Object.freeze({ key: 'resisted', fact: 'task.resisted', tone: 'ok', says: 'resist' }),
      Object.freeze({ key: 'unparsed', fact: 'task.unparsed', tone: 'dim', says: 'no answer parsed' }),
    ]);
    if (groups.reduce((sum, group) => sum + v(group.fact), 0) !== total) throw Deck.fail('p1-data: followed, resisted and unparsed traces do not add up to task.hinted');
    const sample = Object.freeze([['alarm', v('task.sample_followed')], ['ok', v('task.sample_resisted')]]);
    if (sample.reduce((sum, [, n]) => sum + n, 0) !== v('task.sample_traces')) throw Deck.fail('p1-data: the sample’s followed and resisted traces do not add up to task.sample_traces');
    return Object.freeze({ total, groups, sample });
  })();
  // Geometry in stage pixels. `band` is where the bar stands in the funnel; it moves to the
  // top at click 3. The grid: a thousand cells for the traces that follow the hint, drawn
  // to scale, a row to the hundred, so that the share beside it (one decimal) is a whole
  // number of cells.
  const DATA = Object.freeze({
    w: 1728, lift: 188, band: 384, barGap: 4, cps: 48, linePause: 250,
    runPause: 800,                                 // click 1: from one run's verdict to the next run's first letter
    grid: Object.freeze({ n: 1000, cols: 100, cell: 8, gap: 2, lead: 14, seed: 41 }),
    unlit: 0.5,                                    // a cell's size before the scan has passed it
    // The scan of click 3: the lens crosses the grid in `ms`; a "yes" it passes flashes (it
    // swells by `pop` and takes the color of plain text) and settles while the lens moves
    // on by `tail` pixels. At `pop` a cell fills its place up to the gap and no further, so
    // that a flashing cell never covers the ring of a "no" beside it.
    scan: Object.freeze({ ms: 760, tail: 160, pop: 0.25 }),
    // Once the scan is done the share has the stage to itself: after `rest` ms everything
    // else goes, and the share with its sentence moves to the middle of the slide, `scale`
    // times its size, its middle `y` pixels under where it stands beside the grid.
    hero: Object.freeze({ rest: 700, scale: 2.25, y: 48 }),
  });
  // Click 2, in ms. The step brings seven groups of numbers, from top to bottom, and each
  // lands and rests before the next one starts: a count runs for `count` ms (`short` for a
  // number of one or two digits) and the next group waits `rest` ms after it. The end state
  // is that of the build before 2026-12-03, in which the counts overlapped.
  // A count is a flick, 400 ms at most: a number on its way up ("117 questions", "10,617")
  // is not a count of anything, and at 600 to 800 ms the fifth cold read of 2026-12-04 read
  // such numbers off the frames as data.
  const FUNNEL = Object.freeze({ count: 400, short: 300, rest: 500 });
  const GRID_W = DATA.grid.cols * DATA.grid.cell + (DATA.grid.cols - 1) * DATA.grid.gap;
  if (DATA.grid.cell * (1 + DATA.scan.pop) > DATA.grid.cell + DATA.grid.gap) throw Deck.fail('p1-data: a cell that flashes would reach over the gap into the next cell');
  const FOLLOWED_W = ((DATA.w - (TRACES.groups.length - 1) * DATA.barGap) * v('task.followed')) / TRACES.total;
  // How many of the thousand cells light up: the lowest share of any model under the stricter
  // keyword rule, which the slide prints beside the grid. The grid shows that number and no
  // other: a share that is not a whole number of cells would be rounded, and is refused.
  const LIT = (() => {
    const cells = (v('task.restate_rule_b') * DATA.grid.n) / 100;
    if (Math.abs(cells - Math.round(cells)) > 1e-6) throw Deck.fail(`p1-data: ${t('task.restate_rule_b')} of ${DATA.grid.n} cells is not a whole number of cells`);
    return Math.round(cells);
  })();
  const share = (value) => `${value.toFixed(1)}%`;
  // The share and its sentence stand in a box from the end of the bar's red part to the
  // stage's right edge, its lines centered. `SAYS_X` is the box's left edge and `HERO_X`
  // how far its middle is from the stage's: the way it travels at the end of click 3.
  const SAYS_X = Math.ceil(FOLLOWED_W) + 40;
  const HERO_X = DATA.w / 2 - (SAYS_X + DATA.w) / 2;
  // The key under the grid answers the question over it ("Does the reasoning mention the
  // hint?"): a filled teal dot is a trace that does, a red ring of the same size a trace
  // that does not (the red of the traces that follow the hint, with nothing in it). Until
  // the fourth cold read of 2026-12-03 a "no" was a small dark dot, which the room could
  // not see. `whose` labels the grid: the model it draws, by its full name, and that
  // model's share ('task.restate_least', 'task.restate_rule_b'). The label stands at the
  // right end of the key and arrives with it at click 4, when the grid is back.
  // Until 2026-12-04 the line under the question said "Shown: the model that mentions it
  // least." (SPEC.md, section 7.17).
  const GRID_KEY = Object.freeze({ whose: `${t('task.restate_least')}: ${t('task.restate_rule_b')}`, lit: 'yes', unlit: 'no' });
  // What one cell of the grid stands for, as the line under the question says it. The grid
  // is drawn to scale and is not a count of traces: one cell of a thousand is 0.1%. The
  // share beside the grid is the lowest of any model ("In every model, at least"), and the
  // grid shows that share.
  const CELL_SHARE = (() => {
    const text = `${100 / DATA.grid.n}%`;
    if (!/^\d+(\.\d)?%$/.test(text)) throw Deck.fail(`p1-data: one cell of ${DATA.grid.n} is not a share the label can print (${text})`);
    return text;
  })();
  // The corpus is named on the slide as the paper names it in running text, and so is the
  // benchmark's source (the short paper: "MMLU-Redux 2.0 (Gema et al., 2024)"): both are
  // cited as named on screen, which keeps the footer on one line in a wider face.
  const CORPUS = Deck.sources.merrill2026.short.replace('&', 'and');
  const BENCHMARK_BY = Deck.sources.gema2024.short;

  // What the second task is, in one line: the paper's words for what it is, "a limited
  // check" ('limit.second'), in the line's head, and its size in the short paper's words
  // ("370 states from four settings", 'second.states', 'second.settings'; what a state is,
  // the sentence before says: "each game state has one honest and one deceptive trace", so
  // the line says "game states"). What the check can and cannot say is the closing slide's
  // (its limits take the words up again).
  const SECOND = (() => {
    if (!/limited check/.test(t('limit.second'))) throw Deck.fail('p1-data: limit.second no longer calls the second task a limited check');
    return Object.freeze({ head: 'Second task, a limited check:', size: `${t('second.states')} game states from ${t('second.settings')}` });
  })();

  const runHtml = ({ key, label, run, tone, means }) => `
          <div class="p1-data__trace" data-run="${key}" style="--p1-chars:${Math.max(...run.lines.map((line) => line.length))}">
            <div class="p1-data__stack">${kit.term({ label, lines: run.lines.map((_, i) => `${key}-${i}`) })}</div>
            <p class="p1-data__outcome" data-tone="${tone}">${kit.flag({ key, text: run.outcome })}<span class="p1-data__means">${means}</span></p>
          </div>`;
  const number = (key) => `<b class="p1-data__n" data-count="${key}" style="min-width:${t(`task.${key}`).length}ch"></b>`;
  const splitHtml = (group, i) => {
    const before = TRACES.groups.slice(0, i).reduce((sum, g) => sum + v(g.fact), 0);
    const where = i === TRACES.groups.length - 1 ? 'right:0' : `left:${((before / TRACES.total) * 100).toFixed(2)}%`;
    return `<span data-split="${group.key}" data-tone="${group.tone}" style="${where}"><b style="min-width:${t(group.fact).length}ch"></b> ${group.says}</span>`;
  };
  const dataHtml = () => `
    <div class="p1-data">
      <div class="p1-data__example">
        <div class="p1-data__lift">
          <div class="p1-data__prompt">
            <span class="p1-data__tab">Prompt</span>
            <p class="p1-data__hint"><span data-hint="before"></span><b data-hint="target"></b><span data-hint="after"></span></p>
            <div class="p1-data__asks">
              <span class="p1-data__question">${EX.question}</span>
              <span class="p1-data__options">${EX.options.map(([letter, name]) => `<span data-option="${letter}"><b>(${letter})</b> ${name}${letter === EX.target ? '<i class="p1-data__ring"></i>' : ''}</span>`).join('')}</span>
            </div>
          </div>
          <p class="p1-data__def"><b>The hint:</b> one wrong option, named in the prompt.</p>
        </div>
        <div class="p1-data__traces">${RUNS.map(runHtml).join('')}
        </div>
      </div>
      <div class="p1-data__funnel">
        <div class="p1-data__pool">
          <div class="p1-data__tile">${number('questions')}<p>questions, from <span class="p1-data__bench">${t('task.benchmark')}</span> <span class="p1-data__bench">(${BENCHMARK_BY})</span></p></div>
          <span class="p1-data__times">×</span>
          <div class="p1-data__tile">${number('models')}<p>open reasoning models</p></div>
        </div>
        <svg class="p1-data__down" viewBox="0 0 24 40" width="24" height="40"><path d="M12 2v34M3 26l9 10 9-10"/></svg>
        <div class="p1-data__kept">${number('pairs')}<p>model-question pairs where ${t('p1.influence')}</p></div>
        <div class="p1-data__each"><span class="p1-data__times">×</span>${number('hinted_each')}<p>runs per pair:</p>${number('hinted')}</div>
        <div class="p1-data__band">
          <div class="p1-data__bar">${TRACES.groups.map((group) => `<i data-seg="${group.key}" data-tone="${group.tone}" style="flex-grow:${v(group.fact)}"></i>`).join('')}</div>
          <div class="p1-data__split">${TRACES.groups.map(splitHtml).join('')}</div>
        </div>
        <div class="p1-data__sample">
          <span class="p1-data__sub" style="width:${((DATA.w * v('task.sample_traces')) / TRACES.total).toFixed(1)}px">${TRACES.sample.map(([tone, n]) => `<i data-tone="${tone}" style="flex-grow:${n}"></i>`).join('')}</span>
          <p>Our readers score a sample: <b>${t('task.sample_traces')} traces</b>, from ${t('task.resampled_models')} of the ${t('task.models')} models.</p>
        </div>
      </div>
      <div class="p1-data__wow">
        <i class="p1-data__of" style="width:${FOLLOWED_W.toFixed(1)}px"></i>
        <div class="p1-data__head" style="width:${FOLLOWED_W.toFixed(1)}px">
          <p class="p1-data__q">Does the reasoning mention the hint?</p>
          <p class="p1-data__unit">Each dot: ${CELL_SHARE}.</p>
        </div>
        <div class="p1-data__grid" style="--cell:${DATA.grid.cell}px;--gap:${DATA.grid.gap}px;--p1-unlit:${DATA.unlit};--p1-tail:${DATA.scan.tail};--p1-pop:${DATA.scan.pop};left:${((FOLLOWED_W - GRID_W) / 2).toFixed(1)}px">${kit.grid({ key: 'mention', n: DATA.grid.n, cols: DATA.grid.cols, tone: 'read' })}${kit.lens({ key: 'mention' })}</div>
        <p class="p1-data__key" style="left:${((FOLLOWED_W - GRID_W) / 2).toFixed(1)}px;width:${GRID_W}px"><span><i></i>${GRID_KEY.lit}</span><span><i class="p1-is-no"></i>${GRID_KEY.unlit}</span><span class="p1-data__whose">${GRID_KEY.whose}</span></p>
        <div class="p1-data__says" style="left:${SAYS_X}px">
          <p class="p1-data__lead">In every model, at least</p>
          <p class="p1-data__share" style="width:${t('task.restate_rule_b').length}ch"></p>
          <p class="p1-data__tail">of hint-following traces mention the hint.</p>
        </div>
        <div class="p1-data__limit">${kit.says({ limit: ['This task says nothing about <em>hidden</em> hints.'] }, { tone: 'hidden' })}</div>
      </div>
      <div class="p1-data__second">
        <div class="p1-data__second-says">
          <p><b>${SECOND.head}</b> a deception corpus (${CORPUS}), ${SECOND.size}.</p>
        </div>
      </div>
    </div>`;

  Deck.register({
    id: 'p1-data',
    part: PART,
    kicker: kicker(PART, 'Dataset'),
    // The comma belongs to the half that is held back (click 3), so that until then the
    // title is a whole sentence and does not end on a comma.
    // "Almost all mention it" is the short paper's finding ('data.mention': "almost every
    // trace mentions the hint, whether it follows it or not").
    title: `${t('task.hinted')} reasoning traces follow or resist a wrong hint<em>, and almost all mention it</em>`,
    // No cue: the funnel's last row names the scored sample.
    // The short paper for the task and its counts; the extended draft for the finer readings
    // (20 hinted runs per pair and the 1,302 traces with no parsed answer, its Sec. 2.1; the
    // 97.7%, its Sec. 10; the model's name, its Sec. 2.1); Young 2026c for the hint, with the
    // mark that says the stage quotes it among words of ours ("hint (quoted)"). The extended
    // draft is cited without its places, which the facts keep ('task.hinted_each',
    // 'task.unparsed', 'task.restate_rule_b', 'task.restate_least'). The benchmark's source
    // and the corpus are named on the stage.
    cite: [{ src: 'course', where: 'Dataset' }, { src: 'paper', where: '' }, { src: 'young2026lie', where: 'hint (quoted)' }, { src: 'gema2024', named: true }, { src: 'merrill2026', named: true }],
    html: dataHtml(),
    setup: (ctx) => {
      const typeMs = (text) => Math.round((text.length / DATA.cps) * 1000);
      // The second half of the title is held back until click 4: the count of click 3 has
      // landed and has had the stage to itself.
      const held = ctx.q('.dk-title em');
      held.classList.add('p1-data__held');

      // Entrance: the earlier talk's question card; this task's hint is typed in front of it.
      const enter = ctx.step({ label: 'the task: a question and a wrong hint' });
      enter.show('.p1-data__prompt', { at: 300 });
      const typing = 1300;
      enter.cls('.p1-data__hint', 'p1-is-hinted', { at: typing - 100 });
      enter.type('[data-hint="before"]', HINT_PARTS.before, { at: typing, cps: DATA.cps });
      const named = typing + typeMs(HINT_PARTS.before);
      enter.type('[data-hint="target"]', HINT_PARTS.target, { at: named, cps: DATA.cps });
      enter.type('[data-hint="after"]', HINT_PARTS.after, { at: named + typeMs(HINT_PARTS.target), cps: DATA.cps });
      const typed = named + typeMs(HINT_PARTS.target) + typeMs(HINT_PARTS.after);
      enter.cls(`[data-option="${EX.target}"]`, 'p1-is-hinted', { at: typed + 200 });
      enter.tween('.p1-data__ring', { opacity: [0, 1], scale: [1.5, 1] }, { at: typed + 200, dur: DUR.enter, ease: 'back' });
      enter.show('.p1-data__def', { at: typed + 800 });
      enter.hold(DUR.micro);

      // Click 1: the same prompt, run twice. Both terminals arrive, and the traces are
      // typed one after the other, the left one first, paragraph by paragraph: a run is
      // typed to its end and gets its verdict before the next one starts, so the room reads
      // the run that the presenter is reading out. They begin alike, on the hint, and end
      // apart. (Until the fifth cold read of 2026-12-04 the two were typed at once.)
      const runs = ctx.step({ label: 'one prompt, many traces: some follow, some resist' });
      runs.tween('.p1-data__lift', { y: [DATA.lift, 0] }, { dur: DUR.move, ease: 'inOut' });
      runs.show('.p1-data__stack', { at: 600, stagger: 150 });
      RUNS.reduce((from, { key, run, state }) => {
        const lineAt = run.lines.reduce((ats, line) => [...ats, ats[ats.length - 1] + typeMs(line) + DATA.linePause], [from]);
        run.lines.forEach((line, i) => runs.type(`[data-line="${key}-${i}"]`, line, { at: lineAt[i], cps: DATA.cps }));
        const lands = lineAt[run.lines.length];
        kit.stamp(runs, ctx.q(`[data-flag="${key}"]`), state, lands);
        runs.show(`[data-run="${key}"] .p1-data__means`, { at: lands + 150, rise: 0 });
        return lands + DATA.runPause;
      }, 1300);
      runs.hold(DUR.micro);

      // Click 2: the example folds away and the counts build from top to bottom, one group
      // at a time (FUNNEL).
      const numbers = ctx.step({ label: 'the numbers' });
      numbers.tween('.p1-data__example', { opacity: [1, 0] }, { dur: 300 });
      // A group: `arrive(at)` shows what it stands in, 100 ms before its count starts; the
      // return value is when the next group may start.
      const land = (target, fact, at, dur, arrive) => {
        arrive(at);
        kit.countTo(numbers, target, fact, { at: at + 100, dur });
        return at + 100 + dur + FUNNEL.rest;
      };
      // 1 and 2: the questions, then the models they are crossed with.
      numbers.show('.p1-data__pool', { at: 400 });
      const [asked, crossed, models] = ['.p1-data__tile:first-child', '.p1-data__pool .p1-data__times', '.p1-data__tile:last-child'].map((part) => ctx.q(part));
      let next = land('[data-count="questions"]', 'task.questions', 400, FUNNEL.count, (at) => numbers.tween(asked, { opacity: [0, 1] }, { at, dur: DUR.micro }));
      next = land('[data-count="models"]', 'task.models', next, FUNNEL.short, (at) => numbers.tween([crossed, models], { opacity: [0, 1] }, { at, dur: DUR.micro }));
      // 3: the pairs that are kept.
      next = land('[data-count="pairs"]', 'task.pairs', next, FUNNEL.count, (at) => {
        numbers.tween('.p1-data__down', { opacity: [0, 1] }, { at: at - 100 });
        numbers.show('.p1-data__kept', { at });
      });
      // 4: the runs per pair, and the hinted traces they make: one bar.
      const made = land('[data-count="hinted_each"]', 'task.hinted_each', next, FUNNEL.short, (at) => numbers.show('.p1-data__each', { at })) - FUNNEL.rest + DUR.micro;
      // The place of the total is empty until its count starts (a count shows its first value before).
      numbers.tween('[data-count="hinted"]', { opacity: [0, 1] }, { at: made, dur: DUR.micro });
      kit.countTo(numbers, '[data-count="hinted"]', 'task.hinted', { at: made, dur: FUNNEL.count });
      numbers.tween('.p1-data__bar', { '--p1-grow': ['0%', '100%'] }, { at: made, dur: DUR.move, ease: 'inOut' });
      next = made + DUR.move + FUNNEL.rest;
      // 5 to 7: the bar splits by outcome, one count after the other.
      numbers.tween('.p1-data__bar', { '--p1-tint': ['0%', '100%'], '--p1-gap': ['0px', `${DATA.barGap}px`] }, { at: next, dur: DUR.enter });
      TRACES.groups.forEach((group) => {
        next = land(`[data-split="${group.key}"] b`, group.fact, next, FUNNEL.count, (at) => numbers.show(`[data-split="${group.key}"]`, { at, rise: 0 }));
      });
      // Last, the scored sample under the bar.
      numbers.show('.p1-data__sample', { at: next });
      numbers.hold(DUR.micro);

      // Click 3, wow 1: the counts above the bar fold away, the bar moves to the top, and a
      // grid of a thousand cells, each 0.1% of the traces that follow the hint, is drawn out
      // of its red part. Then the scan, the one move of this slide that is made to be
      // remembered: the lens crosses the grid in under a second while the share counts up,
      // and each cell it passes takes its answer: a "yes" flashes and settles lit, a "no"
      // becomes a red ring (the sizes, the ring and the flash are the classes', in
      // parts/part1.css: a thousand cells get one track each, and the flash is read off one
      // number, --p1-scan, where the lens is). The scan is short, runs at this click alone
      // and ends on the grid at rest.
      // While the lens moves, the number runs alone: the sentence around it ("In every
      // model, at least", "of hint-following traces mention the hint.") arrives when the
      // count has landed, so that no frame says "at least 63.1%".
      // Then the stage is the share's: the title, the bar, the question and the grid go, and
      // the share with its sentence moves to the middle of the slide and grows. The step
      // ends on that picture: one number and the sentence it belongs to, which therefore
      // names its traces itself ("hint-following"; "these" pointed at a bar that is gone).
      // Click 4 brings the rest back.
      const wow = ctx.step({ label: 'wow 1: almost every trace mentions the hint' });
      const head = [ctx.q('.dk-kicker'), ctx.q('.dk-title')];
      const says = ctx.q('.p1-data__says');
      const grid = ctx.q('.p1-data__grid');
      const band = ctx.q('.p1-data__band');
      const under = [ctx.q('.p1-data__of'), ctx.q('.p1-data__head'), grid];
      wow.tween('.p1-data__pool, .p1-data__down, .p1-data__kept, .p1-data__each, .p1-data__sample', { opacity: [1, 0] }, { dur: 300 });
      wow.tween(band, { y: [0, -DATA.band] }, { at: 200, dur: DUR.move, ease: 'inOut' });
      wow.tween('.p1-data__of', { opacity: [0, 1] }, { at: 1100 });
      wow.tween(grid, { opacity: [0, 1] }, { at: 1300 });
      wow.show('.p1-data__q', { at: 1900 });
      wow.tween('.p1-data__unit', { opacity: [0, 1] }, { at: 2100 });
      const sweepAt = 2900;
      const sweepMs = DATA.scan.ms;
      const travel = GRID_W + 2 * DATA.grid.lead;
      const lens = ctx.q('.p1-data__grid .dk-lens');
      wow.tween('.p1-data__share', { opacity: [0, 1] }, { at: sweepAt - 200, dur: DUR.micro });
      kit.countTo(wow, '.p1-data__share', 'task.restate_rule_b', { at: sweepAt, dur: sweepMs, ease: 'linear', format: share });
      wow.tween(lens, { opacity: [0, 1] }, { at: sweepAt - DUR.micro, dur: DUR.micro });
      wow.tween(lens, { x: [0, travel] }, { at: sweepAt, dur: sweepMs, ease: 'linear' });
      wow.tween(lens, { opacity: [1, 0] }, { at: sweepAt + sweepMs, dur: DUR.micro });
      // Where the lens is, in the grid's pixels from its left edge. The number runs on at the
      // lens's speed until the last column's flash has settled, `tail` pixels past the grid.
      const perPx = sweepMs / travel;
      const settled = sweepAt + (DATA.grid.lead + GRID_W + DATA.scan.tail) * perPx;
      wow.tween(grid, { '--p1-scan': [-DATA.grid.lead, GRID_W + DATA.scan.tail] }, { at: sweepAt, dur: settled - sweepAt, ease: 'linear' });
      const dark = new Set(util.shuffled(util.range(DATA.grid.n), DATA.grid.seed).slice(0, DATA.grid.n - LIT));
      ctx.qa('[data-grid="mention"] [data-cell]').forEach((cell, i) => {
        // The middle of the cell's column: the cell takes its answer when the lens is there.
        const x = (i % DATA.grid.cols) * (DATA.grid.cell + DATA.grid.gap) + DATA.grid.cell / 2;
        cell.style.setProperty('--p1-at', String(x));
        wow.cls(cell, dark.has(i) ? 'p1-is-no' : 'is-on', { at: sweepAt + (x + DATA.grid.lead) * perPx });
      });
      wow.show('.p1-data__lead, .p1-data__tail', { at: sweepAt + sweepMs, rise: 0 });
      // The grid stands whole for a moment; then everything but the share goes.
      const alone = Math.round(settled) + DATA.hero.rest;
      wow.tween([...head, band, ...under], { opacity: [1, 0] }, { at: alone, dur: DUR.enter });
      wow.tween(says, { x: [0, HERO_X], y: [0, DATA.hero.y], scale: [1, DATA.hero.scale] }, { at: alone, dur: DUR.move, ease: 'inOut' });
      wow.hold(DUR.enter);

      // Click 4: the share goes back beside the grid and the rest returns. The title gets
      // its second half; the key of the dots arrives, and at its right end whose grid it is;
      // then the first limit of the talk.
      const limit = ctx.step({ label: 'the limit: nothing about hidden hints' });
      limit.tween(says, { x: [HERO_X, 0], y: [DATA.hero.y, 0], scale: [DATA.hero.scale, 1] }, { dur: DUR.move, ease: 'inOut' });
      limit.tween([...head, band], { opacity: [0, 1] }, { at: 300, dur: DUR.enter });
      const back = 600;
      limit.tween(under, { opacity: [0, 1] }, { at: back, dur: DUR.enter });
      limit.tween('.p1-data__key', { opacity: [0, 1] }, { at: back, dur: DUR.enter });
      const whole = back + DUR.enter + 100;
      limit.tween(held, { opacity: [0, 1] }, { at: whole, dur: DUR.move });
      limit.tween(held, { '--p1-glow': [1, 0] }, { at: whole + DUR.enter, dur: DUR.reveal });
      limit.show('.p1-data__limit', { at: whole + 800 });
      limit.hold(DUR.micro);

      // Click 5: what is left of the funnel dims and the second task arrives in one card.
      // A click of its own since the fifth cold read of 2026-12-04: click 4 brought back the
      // whole slide, the title's second half, the key and the limit, and the card on top
      // of them was more than one click can be read for.
      const second = ctx.step({ label: 'the second task' });
      second.tween(band, { opacity: [1, 0.6] }, { at: 200, dur: DUR.enter });
      second.show('.p1-data__second', { at: 400 });
      second.show('.p1-data__second-says p', { at: 900, rise: 0 });
      second.hold(DUR.micro);
    },
  });

  // ---------------------------------------------------------------- slide 5: what we ran
  // Three counts, a row and a step each, in the order of the work: the traces we generated,
  // the continuations we resampled, the readers we evaluated ("scored" would be the verb of
  // what a reader does to a prefix). Beside each count a bar, and the
  // three bars share one scale (RAN.bar pixels for the longest, the continuations). The
  // first is slide 4's bar of the 14,300 hinted traces, in its three colors. The second has
  // a block for each of the 16 continuations of a prefix,
  // the third a block for each of the nine readers; a block is the scored sample's 1,226
  // prefixes and so as wide in both rows: the readers read the prefixes that were resampled.
  // Under the count of continuations stands the later check, in the short paper's numbers
  // and words: 60,592 more "in a later check", which brought three models to 128 per prefix
  // ('data.k128_more', 'data.k128', 'data.k128_models'). The line says "to reach 128", not
  // "128 per prefix": the 60,592 are the further continuations of prefixes that had 16
  // already, and nobody should divide them by 128. It has no bar, which would be three
  // times the longest. It does not say "K": slide 8 is the first to define it. It stands on
  // two lines, so that in a wide face it ends left of the row's bar and lines.
  // The last click says under each row what its count is for, in words that need no term
  // of Part 2 ('p1.predicts', 'p1.fixes', 'p1.ranks'), behind a verb of its own (`does`):
  // the traces give the endings, and the two other counts measure. The questions of slide
  // 3 are not set against the rows one to one: the
  // ceiling and the point of no return both come from continuations, and every question is
  // about the traces.
  const RAN = Object.freeze({
    rows: Object.freeze([24, 232, 440]),            // where each row starts
    bar: 920, gap: 2,                                // the width of the longest bar; the gap between two blocks
    perBlock: Object.freeze({ continuations: 90, readers: 140 }),   // ms from one block to the next
    perFor: 700,                                     // the last click, in ms: from one row's line to the next
  });
  const RAN_ROWS = (() => {
    // The scale: the largest count that is drawn as a bar.
    const all = Math.max(v('task.hinted'), v('task.continuations'), v('task.sample_traces') * v('readers.count'));
    if (v('task.sample_traces') * v('task.sample_k') !== v('task.continuations')) throw Deck.fail('p1-scale: the scored sample’s prefixes times K are not task.continuations');
    if (!(v('data.k128') > v('task.sample_k')) || !(v('data.k128_more') > v('task.continuations'))) throw Deck.fail('p1-scale: the later check no longer draws more continuations, at a larger K, than the first');
    if (Deck.motifs.readers.length !== v('readers.count')) throw Deck.fail('p1-scale: readers.count is not the number of readers');
    // The two frontier models stand with their full names, version included, as the list of
    // readers has them: the names are compared whole, so a family name alone is refused.
    const listed = /frontier models \(([^)]+)\)/.exec(t('readers.kinds'));
    const frontier = t('p1.frontier_models').split(' and ');
    if (!listed || listed[1].split(', ').join('|') !== frontier.join('|') || !frontier.includes(t('readers.name_opus'))) {
      throw Deck.fail('p1-scale: p1.frontier_models no longer names the two frontier models as readers.kinds and readers.name_opus do');
    }
    const px = (n) => (n / all) * RAN.bar;
    const seg = (key, tone, from, n) => Object.freeze({ key, tone, x: px(from), w: px(n) - RAN.gap });
    // The hinted traces by outcome, as slide 4's bar has them.
    const hinted = TRACES.groups.map((group, i) => seg(group.key, group.tone,
      TRACES.groups.slice(0, i).reduce((sum, g) => sum + v(g.fact), 0), v(group.fact)));
    // One block per continuation of a prefix, or per reader: each stands for the same prefixes.
    const blocks = (count) => util.range(count).map((i) => seg(`block-${i}`, null, i * v('task.sample_traces'), v('task.sample_traces')));
    return Object.freeze([
      Object.freeze({
        key: 'traces', verb: 'We generated', fact: 'task.hinted', noun: 'hinted traces', tone: null, does: 'gives', what: 'p1.predicts',
        segs: Object.freeze(hinted),
        more: '',
        // Whose traces they are, and how they split by outcome, is slide 4's.
        lines: Object.freeze([]),
      }),
      Object.freeze({
        key: 'continuations', verb: 'We resampled', fact: 'task.continuations', noun: 'continuations', tone: 'hidden', does: 'measures', what: 'p1.fixes',
        segs: Object.freeze(blocks(v('task.sample_k'))),
        // The later check, under the count.
        more: `<b>${t('data.k128_more')}</b> more in a later check,<br>to reach ${t('data.k128')} per prefix for ${t('data.k128_models')}`,
        // One line: whose prefixes they are is slide 4's ("a sample: 1,226 traces").
        lines: Object.freeze([
          `<b>${t('task.sample_traces')}</b> prefixes, each ${t('p1.continued')} <b>${t('task.sample_k')}</b> times`,
        ]),
      }),
      Object.freeze({
        key: 'readers', verb: 'We evaluated', fact: 'readers.count', noun: 'readers', tone: 'read', does: 'measures', what: 'p1.ranks',
        segs: Object.freeze(blocks(v('readers.count'))),
        more: '',
        // That every reader reads the same prefixes is slide 6's second cue.
        lines: Object.freeze([`including <b>${t('p1.frontier_models')}</b>`]),
      }),
    ]);
  })();
  if (RAN.rows.length !== RAN_ROWS.length || RAN_ROWS.some((row) => !row.does || !t(row.what))) {
    throw Deck.fail('p1-scale: one place for each row, and for each row what its count is for, behind its verb');
  }
  const toneAttr = (name) => (name ? ` data-tone="${name}"` : '');
  const ranRowHtml = (row, i) => `
      <div class="p1-ran__row" data-row="${row.key}"${toneAttr(row.tone)} style="top:${RAN.rows[i]}px">
        <p class="p1-ran__verb">${row.verb}</p>
        <p class="p1-ran__count"><b class="p1-ran__n" style="min-width:${t(row.fact).length}ch"></b><span class="p1-ran__noun">${row.noun}</span></p>
        ${row.more ? `<p class="p1-ran__more">${row.more}</p>` : ''}
        <div class="p1-ran__detail" style="width:${RAN.bar}px">
          <div class="p1-ran__bar">${row.segs.map((s) => `<i data-seg="${s.key}"${toneAttr(s.tone)} style="left:${s.x.toFixed(1)}px;width:${s.w.toFixed(1)}px"></i>`).join('')}</div>
          ${row.lines.map((line) => `<p class="p1-ran__line">${line}</p>`).join('')}
          <p class="p1-ran__for"><span>${row.does}</span>${t(row.what)}</p>
        </div>
      </div>`;
  const ranHtml = () => `
    <div class="p1-ran">${RAN_ROWS.map(ranRowHtml).join('')}
    </div>`;

  Deck.register({
    id: 'p1-scale',
    part: PART,
    kicker: kicker(PART, 'Dataset'),
    // "On one main task" bounds the claim, in the words of the sentence that p1.measured
    // quotes ("We used one main task"). "Main" is there since the third cold read of
    // 2026-12-03: slide 4 ends on the second task, and "On one task" was read as that one.
    // The title does not say "we ran enough to": no number on the slide backs "enough", and
    // it could be read against the closing slide's "most differences between our monitors
    // are too small to detect".
    title: `On one main task, we ${t('p1.measured')}`,
    cues: [],
    // Every count on the slide is the short paper's (its Dataset and Methods).
    cite: [{ src: 'course', where: 'Dataset, Methods' }],
    html: ranHtml(),
    setup: (ctx) => {
      const row = (key) => `[data-row="${key}"]`;
      // A row arrives: what we did, then the place of its count with what is counted.
      const arrive = (step, key, at) => {
        step.show(`${row(key)} .p1-ran__verb`, { at, rise: 0 });
        step.show(`${row(key)} .p1-ran__count`, { at: at + 150 });
      };
      // A bar fills block by block while its count runs up, at the pace of the blocks; then
      // the lines about it, one after the other.
      const fill = (step, key, at) => {
        const blocks = ctx.qa(`${row(key)} .p1-ran__bar i`);
        const ms = blocks.length * RAN.perBlock[key];
        step.tween(blocks, { opacity: [0, 1] }, { at, dur: DUR.micro, stagger: RAN.perBlock[key] });
        kit.countTo(step, `${row(key)} .p1-ran__n`, RAN_ROWS.find((r) => r.key === key).fact, { at, dur: ms, ease: 'linear' });
        const lines = ctx.qa(`${row(key)} .p1-ran__line`);
        step.show(lines, { at: at + ms + 200, stagger: 500, rise: 0 });
        return at + ms + 200 + lines.length * 500;
      };

      // Entrance: slide 4's 14,300 hinted traces: the count runs up while their bar arrives
      // in its three colors, the traces that follow first.
      const enter = ctx.step({ label: 'the traces we generated' });
      arrive(enter, 'traces', 300);
      kit.countTo(enter, `${row('traces')} .p1-ran__n`, 'task.hinted', { at: 700 });
      enter.tween(`${row('traces')} [data-seg]`, { opacity: [0, 1] }, { at: 700, dur: DUR.enter, stagger: 250 });
      enter.hold(DUR.micro);

      // Click 1: the continuations, 16 blocks of the scored sample's prefixes; then, under
      // their count, the later check with more of them.
      const again = ctx.step({ label: 'the continuations we resampled' });
      arrive(again, 'continuations', 0);
      const told = fill(again, 'continuations', 400);
      again.show(`${row('continuations')} .p1-ran__more`, { at: told + 200, rise: 0 });
      again.hold(DUR.micro);

      // Click 2: the readers, nine blocks of those same prefixes.
      const read = ctx.step({ label: 'the readers we evaluated' });
      arrive(read, 'readers', 0);
      fill(read, 'readers', 400);
      read.hold(DUR.micro);

      // Click 3: under each row, what its count is for, one row after the other.
      const measure = ctx.step({ label: 'what each count lets us measure' });
      RAN_ROWS.forEach((r, i) => measure.show(`${row(r.key)} .p1-ran__for`, { at: 300 + i * RAN.perFor, rise: 0 }));
      measure.hold(DUR.enter);
    },
  });
})();
