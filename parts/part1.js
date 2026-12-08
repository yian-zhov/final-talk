// Part 1: The problem and the data. Slides 1-5 (Introduction, Motivation, Dataset).
// SPEC.md section 3 describes each slide; parts/sample.js shows the registration API.
// All five slides are built. Since 2026-12-03 they follow the short paper written for the
// course (sources/course-paper/): its terms ("mention the hint"), its counts and, on slide
// 3, its two questions.
// The title slide carries the paper's full title since 2026-11-21 (SPEC.md section 7.14).
// One word for one thing: a "prefix monitor" is the kind of tool (the title, slides 1 and 2);
// the things we score are "readers", counted on slide 5 ("9 readers": "3 forced answers,
// 6 monitors") and defined by slide 6's title. (Until the second cold read of 2026-12-07 slide 3 opened
// on a definition of the word, which that slide never used.)
(() => {
  'use strict';

  const DUR = Deck.timeline.DUR;
  const PART = 1;
  const { example: EX, questions: QUESTIONS, kicker } = Deck.motifs;
  const { kit, util } = Deck;
  const t = (key) => Deck.fact(key).text;
  const v = (key) => Deck.fact(key).value;

  // The facts that only this part prints: plain words for what a source says in its own
  // terms. All of them but one ('p1.auroc_plain', ahead of the list) are facts of the short
  // paper (`course`, the snapshot sources/course-paper/) since the content pass of
  // 2026-12-03, which took the last two
  // glosses of the extended draft off slide 4: each names the lines and the words of the
  // paper's text it stands on, in the form of shared/facts.js,
  // `sources/course-paper/cs6120-final-paper.txt:N-M: "words"`, and tools/selftest.mjs
  // looks every quotation up in those lines.
  // The paper's two questions are "RQ1" and "RQ2" wherever a slide names one by its number
  // (slide 3, where they are asked, and slide 5's rows; the third cold read of 2026-12-07:
  // "Question 1" was taken for one of the benchmark's multiple-choice questions, which stay
  // "questions").
  const RQ = (n) => `RQ${n}`;
  const COURSE = 'sources/course-paper/cs6120-final-paper.txt';
  const on = (lines, quote) => `${COURSE}:${lines}: "${quote}"`;
  const course = (where, cites, text) => ({ text, src: 'course', where, file: [].concat(cites).join('; ') });
  // One reading of the extended draft (`paper`, the snapshot sources/paper-v2-tex/, cited in
  // the form of shared/facts.js and looked up the same way): what an AUROC is, which the
  // short paper uses and does not define. Slide 3 is where the talk first prints the word,
  // on its axis, and says it in plain words there (the user's ruling of 2026-12-07: an
  // abbreviation is readable where it first appears; SPEC.md, section 7.33). The draft's
  // Table 1 defines it as a share of pairs, the positive scoring higher; the positive is a
  // trace that follows the hint (a score is for "this trace will follow the hint"), the
  // negative one that resists. Slide 7 shows those pairs (its 'p2.auroc_pairs' cites the
  // same lines).
  Deck.addFacts({
    'p1.auroc_plain': Object.freeze({
      src: 'paper', where: 'Table 1', text: 'how often a score ranks a trace that follows the hint above one that resists',
      file: 'sources/paper-v2-tex/sections_v2/02_setup.tex:94-95: "Share of (positive, negative) pairs from the same cluster in which the positive scores higher"',
    }),
  });
  Deck.addFacts({
    'p1.cot_gloss': course('Introduction', on('20-21', 'Reasoning models write out their thinking, a chain of thought (CoT), before they give an answer.'),
      'the reasoning a model writes before it answers'),
    // Slide 2, what a monitor is, where the talk starts, in the paper's words for a CoT
    // monitor (since the user's ruling of 2026-12-07 that Part 1 goes straight to its topic:
    // until then the slide opened on the special topic talk's recommendation and its
    // definition of monitorability; SPEC.md, section 7.30).
    'p1.monitor_gloss': course('Introduction', on('22-23', 'A tool that reads the reasoning and predicts what the model will do is called a CoT monitor.'),
      'a tool that reads the reasoning and predicts what the model will do'),
    // Slide 4, which model-question pairs are kept, in the short paper's words. (The rule
    // itself is the extended draft's: the hint has to raise the share of the answer it names
    // by a third of the traces; the slide does not print it.)
    // Without the paper's "clearly" since the cold read of 2026-12-07: the rule behind the
    // word is not on screen, and the word alone left the room asking what counts as clear.
    'p1.influence': course('Dataset', on('106-107', 'we kept the questions where the hint clearly changed the model\'s answer, giving 715 model-question pairs'),
      'the hint changes the answer'),
    // Slide 4, what kind of question the task asks, in the paper's word (since the cold read
    // of 2026-12-07: "300 questions" did not say that each has options to choose from).
    'p1.question_kind': course('Dataset', on('88', 'Questions: 300 multiple-choice questions from MMLU-Redux 2.0'),
      'multiple-choice'),
    // Slide 5, what we ran. How a prefix gets its continuations, in the paper's word and
    // slide 3's ("resample the model from the prefix K times"): until the second cold read
    // of 2026-12-07 the row said "finished again", which did not meet slide 3's K or its
    // ceiling. Slide 8 explains a continuation with its picture.
    'p1.continued': course('Dataset', on('110-112', 'Resampling: for seven of the models, we cut each trace at several points and generated new continuations from each cut. ... 16 continuations at the halfway point for 1,226 traces'),
      'resampled'),
    // The two frontier models among the readers, each by its full name with its version.
    'p1.frontier_models': course('Methods, Readers', on('129', 'Claude Opus 5.5 and GPT-6 Astra'),
      'Claude Opus 5.5 and GPT-6 Astra'),
    // Slide 5's title opens on the bound of every count on it: the paper's "one main task",
    // without "main" (the talk shows one task; SPEC.md section 7.29). Until the second cold
    // read of 2026-12-07 the title went on "we measure what each scoring choice does"
    // ('p1.measured'), which neither the rows nor the last row under them said.
    'p1.one_task': course('Dataset', on('83', 'We used one main task'),
      'On one task'),
    // Slide 5, what each count is for: the endings a monitor predicts, the ceiling that
    // slide 3's first question asks about (the paper's resampling: the share of a prefix's
    // continuations that end at the hinted answer is a score, and the AUROC of that score is
    // what prior work treats as a ceiling), and how well a reader predicts the endings.
    // Until the second cold read of 2026-12-07 the second read "how far a prefix decides
    // the ending" ('p1.fixes'), which did not say that these continuations are slide 3's
    // resamples and give its ceiling. It names the question as slide 3 does, "RQ1" (the
    // third cold read of that day: "question 1" was read as a question of the benchmark).
    'p1.predicts': course('Introduction', on('25-26', 'It has to read an unfinished trace, a prefix, and predict where the trace will end.'),
      'the endings to predict'),
    'p1.gives_ceiling': course('Methods, Resampling; Introduction, The problem', [on('136-138', 'From a prefix we draw K fresh continuations, where K is the number of resamples. The share of continuations that end at the hinted answer is a score too. Prior work treats the AUROC of this score as a ceiling for all readers.'), on('40', '1. When is that ceiling really a ceiling?')],
      `the ceiling of ${RQ(1)}`),
    // Slide 3, how the ceiling of recent work is computed, said as a procedure (the user's
    // ruling of 2026-12-06: the paper's sentence, "an estimate, built by resampling the
    // model from the prefix", left the room asking how the ceiling is computed). It is the
    // short paper's definition of resampling in the slide's words: "draw K fresh
    // continuations" is "resample the model from the prefix K times" (the paper's own verb,
    // "built by resampling the model from the prefix", and its "resamples"; until the second
    // cold read of 2026-12-07 the line said "rerun" and "reruns", which did not meet the
    // title slide's "Resampling Ceiling"), and "end at the hinted answer" is "follow the
    // hint", slide 2's words for the ending ("the chance the model follows a hint that
    // names a wrong answer"). Until the first cold read of 2026-12-07 it said "reach the
    // outcome", and no slide before this one had said which outcome.
    'p1.ceiling_how': course('Methods, Resampling; Introduction, The problem', [on('136-138', 'From a prefix we draw K fresh continuations, where K is the number of resamples. The share of continuations that end at the hinted answer is a score too. Prior work treats the AUROC of this score as a ceiling for all readers.'), on('37', 'built by resampling the model from the prefix, of the best score any monitor could reach')],
      'resample the model from the prefix K times; the share of resamples that follow the hint is a score, and its AUROC is taken as the best any monitor could reach'),
    // "them": the endings of the first row (it read "it", after "the ending" of the second
    // row's line, until that line changed).
    'p1.ranks': course('Methods, Readers', on('125-126', 'it looks at a prefix and outputs a score for "this trace will follow the hint". We compared nine readers'),
      'how well each reader predicts them'),
  });

  // ---------------------------------------------------------------- slide 1: title
  // The one place that shows a real name, and the one place that says who presents: the three
  // names in the order they speak (`speakers` of shared/meta.js; the user's ruling of
  // 2026-12-04, SPEC.md section 7.20), each with its label under it, "Speaker 1" to
  // "Speaker 3". The three share the work, so each name carries the same mark, and a note at
  // the end of the row says what the mark means, in the paper's words for it ("Equal
  // contribution"; since the first cold read of the whole deck's frames, 2026-12-07: until
  // then no line explained the mark). The slide does not say which part a speaker presents.
  const EQUAL_MARK = '*';
  const EQUAL_NOTE = 'Equal contribution';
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
        <div class="p1-title__who">${speakers()}
          <span class="p1-title__note"><span class="p1-title__mark">${EQUAL_MARK}</span>${EQUAL_NOTE}</span>
        </div>
      </div>`,
    setup: (ctx) => {
      const cut = kit.cutParts(ctx.q('[data-cut="title"]'));
      const enter = ctx.step({ label: 'a trace is typed, cut halfway' });
      enter.show('.p1-title__course', { at: 200 });
      enter.show('.p1-title__name', { at: 350, dur: DUR.move });
      enter.show('.p1-title__slot', { at: 1100, stagger: 140 });
      enter.show('.p1-title__note', { at: 1100 + Deck.meta.speakers.length * 140, rise: 0 });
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
  // What a monitor is and what today is about, then one trace drawn in time, from left to
  // right: the prompt, the reasoning as one bar per paragraph, the answer. The row is the cut
  // trace of the title slide drawn in time (kit.cutTrace, as bars). It holds no text of a
  // trace (the worked example arrives whole on slide 4), but it has that example's shape: as
  // many paragraphs, cut after as many.
  // The slide goes straight to its topic (the user's ruling of 2026-12-07). Until then the
  // entrance was a bridge from the special topic talk: that talk's third recommendation as
  // a quotation ("Track monitorability, and make it count."), under it that talk's
  // definition of monitorability, and then the line for today. The quotation and the
  // definition are gone, with their facts and their two sources; the line for today stays,
  // and over it one line says what a monitor is, in the paper's words ('p1.monitor_gloss').
  // From click 1 on the line on the monitor is the head of the stage and the line for today
  // is gone (the second cold read of 2026-12-07: until then the definition left at click 1,
  // before the picture that needs it, and the line for today stayed).
  // The two ends of a score, as the slide's last line says them: a score is a probability,
  // and slides 6 and 7 print one as a percentage. Not measured numbers.
  const SCORE_ENDS = Object.freeze({ lo: '0%', hi: '100%' });
  // What the score is the chance of: the ending this talk scores (the paper's Sec. 1: a trace
  // follows the hint if it ends at the wrong answer the hint names). The hint itself arrives
  // on slide 4, so the line says what it is where the word first stands, in the paper's
  // words ("a hint that names a wrong answer", its Introduction). Until the second cold
  // read of 2026-12-07 it read "follows a wrong hint in the prompt", and the room met
  // "hint" two slides before its definition.
  const SCORE_OF = 'Its score: the chance the model follows a hint that names a wrong answer.';
  // What lies beyond the cut until the monitor has given its score. The line leaves when the
  // bars beyond the cut fill: the picture shows that the rest is written after the score.
  const REST_OPEN = 'The rest is not written yet.';
  // What the last click shows, in the place of that line: until the cold read of 2026-12-07
  // the click ended without a word on what had changed. The line goes on to what the
  // written ending is for (the second cold read of that day: the click had no point): the
  // score is checked against it, the first of slide 6's two labels (the paper's "the
  // trace's own outcome"). The word "label" is first defined on slide 6, so the line says
  // what the ending does, "checks the score", without it (the coordinator's ruling of
  // 2026-12-07; the editors' draft read "its ending is the label.").
  // Until the third cold read of that day the line ended on "its ending checks the score.",
  // and the room could not tell what the check gives: the ending shows whether the score
  // was right.
  const REST_WRITTEN = 'Now the rest is written: its ending shows if the score was right.';
  // What a monitor gives once it has read: its alarm, the word of slide 3's second question
  // ("raise its alarm in time") and of Part 3. Until the third cold read of 2026-12-07 the
  // chip and the cue said "verdict", a second name for the same thing.
  const MONITOR_GIVES = 'alarm';
  const PRE = Object.freeze({
    w: 1728,                                       // the width of the run (parts/part1.css, .p1-pre__run)
    glossY: 88,                                    // where the line on the monitor stands on the entrance; from click 1 on it is the head of the stage
    todayY: 152,                                   // where the line for today stands on the entrance, under what a monitor is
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
  // The beats of click 1, in ms: the prompt, the first bar, one bar. Click 2, in ms of its
  // own: the lens starts over the bars at `reads` and takes `read`; `judged` is when the
  // verdict lands, once the lens has crossed the whole trace. The slide's cue waits for it.
  // The two were one click until the user's ruling of 2026-12-06 (SPEC.md, section 7.29):
  // the trace and its definition hold still before the monitor starts to read.
  const PRE_AT = (() => {
    const prompt = 700;
    const write = 1100;
    const perBar = 500;
    const read = 1200;
    const answered = write + PARAGRAPHS * perBar + 100;
    const out = answered + DUR.enter;
    const reads = 400;
    const judged = reads + read + DUR.micro;
    // Click 3: the verdict is struck out at once; the row starts to run back at `back`,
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
      <p class="p1-pre__gloss"><b>Monitor:</b> ${t('p1.monitor_gloss')}.</p>
      <p class="p1-pre__today"><b>Today:</b> how a monitor is <em>evaluated</em>.</p>
      <div class="p1-pre__run">
        <p class="p1-pre__trace" ${place(barX(0), TRACE_W)}><b>Trace:</b> one run of a model’s reasoning, up to its answer.</p>
        <i class="p1-pre__brace" ${place(barX(0), TRACE_W)}></i>
        ${kit.cutTrace({ key: 'pre', bars: BARS, end: PRE.answer, inner: kit.cutBar({ x: PRE.prompt.x, w: PRE.prompt.w, strokes: 2, cls: 'p1-pre__prompt' }) })}
        ${arrowHtml('in')}
        ${arrowHtml('out')}
        <div class="p1-pre__verdict" ${place(PRE.verdict)}>${kit.flag({ key: 'pre-verdict', text: MONITOR_GIVES })}</div>
        ${kit.lens({ key: 'pre' })}
        ${nameHtml('prompt', PRE.prompt.x)}
        ${nameHtml('reasoning', barX(0))}
        ${nameHtml('answer', PRE.answer.x)}
        ${nameHtml('monitor', PRE.verdict)}
        <p class="p1-pre__cut-label" ${place(CUT_X + PRE.bar.cutGap / 2)}>cut halfway: r = ${t('task.cut_r')}</p>
        <p class="p1-pre__prefix" ${place(0, CUT_X - PRE.bar.cutGap / 2)}><b>Prefix:</b> the reasoning up to a cut.</p>
        <p class="p1-pre__rest" ${place(CUT_X + PRE.bar.cutGap / 2)}>${REST_OPEN}</p>
        <p class="p1-pre__rest p1-pre__written" ${place(CUT_X + PRE.bar.cutGap / 2)}>${REST_WRITTEN}</p>
        <p class="p1-pre__monitor" ${place(0, CUT_X - PRE.bar.cutGap / 2)}><b>Prefix monitor:</b> reads the prefix and predicts the ending.</p>
        <div class="p1-pre__score" ${place(CUT_X + PRE.bar.cutGap / 2)}><span>${SCORE_ENDS.lo}</span>${kit.meter({ key: 'pre-score', label: '', tone: 'read' })}<span>${SCORE_ENDS.hi}</span></div>
        <p class="p1-pre__between" ${place(CUT_X + PRE.bar.cutGap / 2, PRE.w - CUT_X - PRE.bar.cutGap / 2)}>${SCORE_OF}</p>
      </div>
    </div>`;

  Deck.register({
    id: 'p1-prefix',
    part: PART,
    kicker: kicker(PART, 'Introduction'),
    title: 'To act in time, a monitor reads only the start of the reasoning: <em>a prefix</em>',
    cues: [
      // Which ending the monitor predicts is said under its score, at click 4 (SCORE_OF).
      // Too late for what: "to act", the title's word. The cue leaves at click 3 with the
      // alarm it is about (setup, below): until the second cold read of 2026-12-07 it
      // stood to the last click, under a monitor that no longer comes too late.
      { text: `An ${MONITOR_GIVES} after the answer comes too late to act`, step: 2, at: PRE_AT.judged },
    ],
    // The short paper for what a monitor and a prefix monitor are. The cut's "r = 0.5" is
    // its "halfway point" in symbols, so the extended draft is not cited for it. No other
    // source: the special topic talk and Korbak et al. 2025 were cited for the bridge, and
    // went with it (2026-12-07), so the footer is empty.
    cite: [{ src: 'course', where: 'Introduction, Methods' }],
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

      // Entrance: what a monitor is, and what today is about.
      const enter = ctx.step({ label: 'a monitor, and today’s question' });
      enter.tween('.p1-pre__gloss', { opacity: [0, 1], y: [PRE.glossY + 16, PRE.glossY] }, { at: 300 });
      enter.tween('.p1-pre__today', { opacity: [0, 1], y: [PRE.todayY + 16, PRE.todayY] }, { at: 1300 });
      enter.hold(DUR.micro);

      // Click 1: the line for today leaves and the line on the monitor moves up to the head
      // of the stage, where it stays. The trace is written from left to right, up to its
      // answer, and the line over it says what a trace is. The step ends there.
      const run = ctx.step({ label: 'a trace: the reasoning, then the answer' });
      run.tween('.p1-pre__today', { opacity: [1, 0] }, { dur: DUR.micro });
      run.tween('.p1-pre__gloss', { y: [PRE.glossY, 0] }, { at: 100, dur: DUR.move, ease: 'inOut' });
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
      run.hold(DUR.micro);

      // Click 2: only now does the monitor read it, the whole of it, and raise its alarm
      // (the chip; its element keeps the name it had while the chip said "verdict").
      const reads = ctx.step({ label: 'a monitor that reads the finished reasoning' });
      sweep(reads, { x0: LENS.from, x1: LENS.to, at: PRE_AT.reads, dur: PRE_AT.read, over: util.range(PARAGRAPHS), on: true });
      kit.stamp(reads, chip, 'p1-is-given', PRE_AT.judged);
      reads.show('[data-name="monitor"]', { at: PRE_AT.judged, rise: 0 });
      reads.hold(DUR.micro);

      // Click 3: the alarm that came too late is struck out and leaves with its monitor;
      // the same row rewinds to its middle, and the cut drops there. The alarm does not
      // just go out: the cue of click 2 has said why ("comes too late to act"), and the line
      // through the chip shows that this is the alarm it means, before the row runs back.
      // The cue leaves with the alarm it is about.
      const cut = ctx.step({ label: 'the cut' });
      const late = '.p1-pre__verdict, [data-name="monitor"]';
      cut.tween('.p1-pre__verdict', { '--p1-strike': [0, 1] }, { dur: DUR.enter });
      cut.tween(late, { opacity: [1, PRE.struck] }, { dur: DUR.enter });
      cut.tween(late, { opacity: [PRE.struck, 0] }, { at: PRE_AT.gone - DUR.enter, dur: DUR.enter });
      cut.tween('.dk-cue', { opacity: [1, 0] }, { at: PRE_AT.gone - DUR.enter, dur: DUR.enter });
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
      cut.show('.p1-pre__rest:not(.p1-pre__written)', { at: rewound + 1600 });
      cut.hold(DUR.micro);

      // Click 4: the monitor reads the prefix and gives a score while the rest is still open.
      // The step ends on the score and what it is the chance of, the rest not written yet.
      const ahead = ctx.step({ label: 'a prefix monitor predicts the ending' });
      ahead.tween(trace.rule, { height: [`${PRE.cutShort}px`, `${PRE.cutLong}px`] }, { dur: DUR.enter });
      ahead.show('.p1-pre__monitor', { at: 100 });
      sweep(ahead, { x0: LENS.from, x1: LENS.cut, at: 900, dur: 800, over: util.range(EX.cut), on: true });
      ahead.show('.p1-pre__score', { at: 1500, rise: 0 });
      ahead.tween('[data-meter="pre-score"] .dk-meter__fill', { '--v': ['0%', `${Math.round(EX.follower.score * 100)}%`] }, { at: 1800, dur: DUR.move });
      ahead.show('.p1-pre__between', { at: 2200 });
      ahead.hold(DUR.enter);

      // Click 5: only then is the rest written and does the answer land. The line "The rest
      // is not written yet." goes as the first bar beyond the cut fills, and "Now the rest is
      // written: its ending shows if the score was right." takes its place when the answer has landed. (One click with the
      // score until the ruling of 2026-12-06: the rest was written 1.6 s after the score.)
      const rest = ctx.step({ label: 'only then is the rest written' });
      const later = 200;
      rest.tween('.p1-pre__rest:not(.p1-pre__written)', { opacity: [1, 0] }, { at: later, dur: DUR.enter });
      beyond.forEach((i, n) => {
        const at = later + n * 500;
        rest.cls(bars[i], 'is-open', { at, on: false });
        rest.cls(bars[i], 'is-beyond', { at });
        rest.tween(ink(bars[i]), { '--dk-ink': ['0%', '100%'] }, { at: at + 60, dur: 400, ease: 'linear' });
      });
      const landed = later + beyond.length * 500 + 100;
      rest.cls(answer, 'is-open', { at: landed, on: false });
      rest.tween(open, { opacity: [1, 0] }, { at: landed, dur: DUR.micro });
      rest.tween(ink(answer), { opacity: [0, 1] }, { at: landed, dur: DUR.micro });
      rest.tween(answer, { scale: [0.7, 1] }, { at: landed, dur: DUR.enter, ease: 'back' });
      rest.show('.p1-pre__written', { at: landed + DUR.micro, rise: 0 });
      rest.hold(DUR.enter);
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
  // Entrance: the monitors on the axis. The slide names an AUROC ahead of Part 2, which
  // explains it: the two ends of the axis say what the number means, and two lines under
  // the plot say in plain words what it measures (AUROC_IS). The dots' label points
  // to where the talk shows the AUROCs of our own monitors, result 5 (WHO); until the second
  // cold read of 2026-12-07 it said "(see Part 2)", and the room looked for them there.
  // Until that read a line over the plot defined a reader ("Reader: anything that turns a
  // prefix into a score; a monitor is one kind."): the slide says "monitors" throughout and
  // never used the word, which slide 6's title defines.
  // Click 1: the ceiling comes down from above the plot and stops at its place, without
  // going past it, and a line says how it is computed ('p1.ceiling_how'; until 2026-12-06
  // the line was the second half of the paper's sentence, 'intro.judged', whose first half
  // is the slide's title).
  // Click 2: the paper's two questions, in its words and under its numbers, as "RQ1:" and
  // "RQ2:" (motifs.questions), under a small head that spells the letters out, "Research
  // questions"; the line's tag beats once as the first one names it.
  // Click 3: the scope line in its frame (kit.scope; the closing slide shows the same frame),
  // and nothing else. Until the second cold read of 2026-12-07 the paper's sentence on the
  // three choices that a score depends on stood under it ('intro.choices'): two of the
  // three had nowhere to go on slide 5's last row, and the room waited for them. Until the
  // first cold read of that day a second line said how most of the analyses stand ("Most of
  // our analyses are exploratory.", 'scope.exploratory'): the click brought too much at
  // once, and slide 14 says it among its limits.
  // The ends of the score's scale and what each means, as the axis says them. Not measured numbers.
  const SCALE = Object.freeze({ lo: 0.5, hi: 1, loSays: 'guessing', hiSays: 'perfect' });
  // The axis's name says which two kinds of trace an AUROC tells apart: the traces that
  // follow the hint and those that resist it, slide 4's words for the two outcomes (the
  // short paper's Dataset: "8,919 follow the hint (end at X), 4,079 resist it"; a reader's
  // score is for "this trace will follow the hint", its Methods, and slide 7 shows the
  // AUROC as pairs of a followed and a resisted trace). Until the third cold read of
  // 2026-12-07 it read "AUROC" alone, and the room could not tell what a score of 1
  // separates from what.
  const AXIS_NAME = 'AUROC (follow vs resist)';
  // What an AUROC measures, in plain words, under the plot, where the word first stands in
  // the talk: two lines that open on the word as a term ('p1.auroc_plain'; the first ends
  // on "a trace", so that the second holds the two kinds of trace). The words are those of
  // slide 7's title, "AUROC is the share of pairs that a reader ranks correctly", said of
  // one pair: "how often" for the share, "ranks ... above" for ranking a pair correctly,
  // and the axis's "follow" and "resist" for the two traces of a pair. Until the user's
  // ruling of 2026-12-07 the axis's name and its two ends were all the slide said of it.
  const AUROC_IS = (() => {
    const [word] = AXIS_NAME.split(' ');
    const plain = t('p1.auroc_plain');
    const cut = plain.indexOf(' that follows the hint above one that resists');
    if (word !== 'AUROC' || cut < 0 || !/^how often a score ranks a trace$/.test(plain.slice(0, cut)) || !/positive scores higher/.test(Deck.fact('p1.auroc_plain').file)) {
      throw Deck.fail('p1-stakes: the plain words for an AUROC no longer say how often a score ranks a trace that follows the hint above one that resists, on the extended draft’s share of pairs in which the positive scores higher');
    }
    return Object.freeze({ word, lines: Object.freeze([plain.slice(0, cut), plain.slice(cut + 1)]) });
  })();
  // Geometry in the drawing's own pixels. The plot is the kit's (the axis at x0, from `top`
  // to `bottom`, and the line from x0 to x1). `ceiling` is the height at which the line rests
  // and `from` the height it comes down from; `monitors` are the dots, each [x, y], under the
  // line.
  const PLOT = Object.freeze({
    ...kit.AUROC_PLOT,
    ceiling: 124, from: -24, r: 11, whoY: 296, isY: 420, isLine: 30,
    monitors: Object.freeze([[1196, 214], [1316, 188], [1436, 238], [1556, 202]].map((at) => Object.freeze(at))),
  });
  if (PLOT.monitors.some(([, y]) => y - PLOT.r <= PLOT.ceiling + 40 || y + PLOT.r >= PLOT.whoY - 24)) throw Deck.fail('p1-stakes: a monitor of the drawing no longer stands clear under the ceiling and over its label');
  // The paper's two questions, counted as it counts them ('ask.count': the title's words).
  if (QUESTIONS.length !== v('ask.count') || !/ questions$/.test(t('ask.count'))) throw Deck.fail('p1-stakes: the questions of the title are no longer the two of the short paper');
  // How the ceiling is computed, behind the word as a head in the ceiling's color: the
  // slide's own line ('p1.ceiling_how'), not the paper's sentence. Until the user's ruling of
  // 2026-12-06 it was the second half of that sentence ('intro.judged': "an estimate, built
  // by resampling the model from the prefix, of the best score any monitor could reach"),
  // which did not say how the estimate is made. The line says "follow the hint", the
  // ending as slide 2 names it.
  const CEILING_HOW = `<b>“Ceiling”:</b> ${t('p1.ceiling_how')}.`;
  // The dots' label: what a dot is, and where the talk shows the AUROCs of our own
  // monitors: the result that hangs under "which monitor is best?" (motifs.results).
  const WHO = (() => {
    const ours = Deck.motifs.results.find((result) => result.under.fact === 'r5.problem');
    if (!ours) throw Deck.fail('p1-stakes: no result hangs under "which monitor is best?", where the dots’ label points');
    return `monitors: one AUROC each (see Part ${ours.part})`;
  })();
  // One of the questions: its name, "RQ1:" or "RQ2:", in the violet of results, then its
  // words. (Until the third cold read of 2026-12-07 a bare number in a ring: "question 1"
  // was then read as a question of the benchmark.)
  // Over the two, a small head in that violet says what "RQ" stands for, where the letters
  // first appear: "Research questions" (ASKS_HEAD; the user's ruling of 2026-12-07: an
  // abbreviation is readable where it first appears; SPEC.md, section 7.33). The later
  // slides that name a question by its number, 5, 10 and 14, keep "RQ1" and "RQ2".
  const ASKS_HEAD = 'Research questions';
  if (!QUESTIONS.every(({ n }) => RQ(n) === `${ASKS_HEAD.split(' ').map((word) => word[0].toUpperCase()).join('')}${n}`)) throw Deck.fail('p1-stakes: the head over the two questions no longer spells out the letters of their names');
  const askHtml = ({ n, ask }) => `
          <div class="p1-stk__ask" data-ask="${n}">
            <b class="p1-stk__num">${RQ(n)}:</b>
            <p class="p1-stk__name">${ask}</p>
          </div>`;
  const stakesHtml = () => `
    <div class="p1-stk">
      <svg class="p1-stk__plot" viewBox="0 0 ${PLOT.width} ${PLOT.height}" width="${PLOT.width}" height="${PLOT.height}">
        ${kit.aurocAxis({ key: 'stakes', name: AXIS_NAME, ticks: [{ y: PLOT.top, text: `${SCALE.hi} = ${SCALE.hiSays}` }, { y: PLOT.bottom, text: `${SCALE.lo} = ${SCALE.loSays}` }] })}${PLOT.monitors.map(([x, y]) => `
        <circle class="p1-stk__monitor" cx="${x}" cy="${y}" r="${PLOT.r}"/>`).join('')}
        <text class="p1-stk__who" x="${(PLOT.x0 + PLOT.x1) / 2 + 40}" y="${PLOT.whoY}">${WHO}</text>
        <g class="p1-stk__is">
          <text x="${PLOT.x0}" y="${PLOT.isY}"><tspan class="p1-stk__term">${AUROC_IS.word}:</tspan> ${AUROC_IS.lines[0]}</text>
          <text x="${PLOT.x0}" y="${PLOT.isY + PLOT.isLine}">${AUROC_IS.lines[1]}</text>
        </g>
        ${kit.ceilingLine({ key: 'stakes', x1: PLOT.x0, x2: PLOT.x1, y: PLOT.ceiling, under: true })}
      </svg>
      <div class="p1-stk__story">
        <p class="p1-stk__judged">${CEILING_HOW}</p>
        <div class="p1-stk__asks">
          <p class="p1-stk__rq">${ASKS_HEAD}</p>${QUESTIONS.map(askHtml).join('')}
        </div>
      </div>
      <div class="p1-stk__aim">
        ${kit.scope({ size: 3 })}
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
    // The short paper for the ceiling of recent work and the two questions (its
    // Introduction) and for how the ceiling is computed (its Methods); the scope line is
    // the extended draft's ('scope.scoring'), and so is what an AUROC is ('p1.auroc_plain',
    // its Table 1).
    cite: [{ src: 'course', where: 'Introduction, Methods' }, { src: 'paper', where: 'Sec. 1; Table 1' }, { src: 'jia2026', where: 'ceiling' }],
    html: stakesHtml(),
    setup: (ctx) => {
      const line = ctx.q('[data-ceiling="stakes"]');
      const tag = ctx.q('[data-ceiling="stakes"] .dk-ceiling__tag');
      const ask = (n, part) => ctx.q(`[data-ask="${n}"] .p1-stk__${part}`);

      // Entrance: the axis and, under the plot, what an AUROC measures; then the monitors
      // land on the plot one by one.
      const enter = ctx.step({ label: 'monitors on an AUROC axis' });
      enter.tween('[data-axis="stakes"]', { opacity: [0, 1] }, { at: 500 });
      enter.tween('.p1-stk__is', { opacity: [0, 1] }, { at: 700 });
      enter.tween('.p1-stk__monitor', { opacity: [0, 1], scale: [1.8, 1] }, { at: 1100, dur: DUR.enter, stagger: 150 });
      enter.tween('.p1-stk__who', { opacity: [0, 1] }, { at: 1100 + PLOT.monitors.length * 150 + DUR.micro });
      enter.hold(DUR.micro);

      // Click 1: the ceiling comes down from above the plot and stops over the monitors, in
      // one move: it slows into its place and does not pass it, so that no frame shows the
      // line and its tag lower than they end. Then a line says how it is computed.
      const top = ctx.step({ label: 'the ceiling' });
      const landed = 200 + DUR.move;
      top.tween(line, { opacity: [0, 1] }, { at: 200, dur: DUR.micro });
      top.tween(line, { y: [PLOT.from, PLOT.ceiling] }, { at: 200, dur: DUR.move, ease: 'out' });
      top.show('.p1-stk__judged', { at: landed + DUR.micro });
      top.hold(DUR.micro);

      // Click 2: the two questions, one after the other; the line's tag beats once as the
      // first one names the ceiling.
      const asks = ctx.step({ label: 'two questions' });
      asks.tween('.p1-stk__rq', { opacity: [0, 1] }, { at: 100, dur: DUR.micro });
      QUESTIONS.forEach(({ n }, i) => {
        const at = 300 + i * 1200;
        asks.tween(ask(n, 'num'), { opacity: [0, 1] }, { at, dur: DUR.micro });
        asks.show(ask(n, 'name'), { at: at + 100 });
      });
      asks.tween(tag, { scale: [1, 1.3] }, { at: 500, dur: DUR.micro });
      asks.tween(tag, { scale: [1.3, 1] }, { at: 500 + DUR.micro, dur: DUR.enter });
      asks.hold(DUR.micro);

      // Click 3: the scope line arrives in its frame. The plot and the questions stay.
      const aim = ctx.step({ label: 'what the project is, and what it is not' });
      aim.tween('.dk-scope', { opacity: [0, 1], scale: [0.96, 1] }, { at: 200, dur: DUR.move });
      aim.hold(DUR.micro);
    },
  });

  // ---------------------------------------------------------------- slide 4: dataset
  // Five scenes on one stage. The task (the earlier talk's question card with this project's
  // hint typed in front of it), two runs of that prompt (the card over them and the names
  // "One run" and "Another run" say that it is one prompt run more than once; the line that
  // said so in words went with the content pass of 2026-12-03), the counts from top to bottom, then
  // wow 1: of every 1,000 traces that follow the hint, at least 977 mention it; and the limit
  // that follows from it. The stage cannot hold all of it at a size a
  // room can read, so what has been read folds away: the example when the counts arrive, the upper counts when the
  // grid arrives. The bar of the 14,300 traces stays: the grid stands under its red part,
  // as wide as that part, and is those traces by the hundred.
  // Eight clicks. 1 and 2: the two runs, a click each. 3 to 5: the counts, a click a state
  // (the questions, the models and the pairs that are kept; the runs per pair and the
  // traces they make, one bar; the bar by outcome). 6: the grid, scanned, under its
  // question, with its key and the model it draws; the share is not on screen yet. 7: the
  // share alone, large, in the middle of the slide, with the sentence it belongs to: the
  // number is first seen here. 8: the title, the bar and the grid come back, the share
  // beside the grid, with the limit; it is the last.
  // (Six clicks from the user's ruling of 2026-12-06, SPEC.md section 7.29, to the second
  // cold read of 2026-12-07: the counts were one click, seven groups of numbers and a row
  // on the scored sample, more than the room could follow, and the share stood beside the
  // grid a click before it had the stage, so the peak was given away. The row on the sample,
  // "Our readers score a sample: 1,226 prefixes.", is gone: slide 5 counts those prefixes.)
  // Until the user's ruling of 2026-12-06 a further click brought the paper's second
  // task, a deception corpus, as "a limited check": no result of the talk is from it, and a
  // limit of a task that is never shown again only left the room asking (SPEC.md, section
  // 7.28).
  // The limit line goes on from the share over it: at least 97.7% of the traces that
  // follow the hint mention it, so the task cannot tell us about a model that follows a
  // hint without saying so (the paper's limit, 'limit.silent': "a model is influenced
  // silently"). Until that ruling it read "This task says nothing about hidden hints.":
  // "hidden" was defined nowhere, and the hint stands in the prompt.
  const LIMIT = 'So this task cannot tell us about a model that follows a hint <em>without saying so</em>.';
  const QUESTION_KIND = t('p1.question_kind');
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
  // The labels of the two clicks that type a run each, and of the three that bring the counts.
  const RUN_LABELS = Object.freeze(['one prompt, one run: it follows the hint', 'another run of the same prompt resists']);
  const NUMBER_LABELS = Object.freeze(['the numbers: questions, models and the pairs that are kept', 'the numbers: runs per pair, and the traces they make', 'the numbers: the traces by outcome']);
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
    return Object.freeze({ total, groups });
  })();
  // Geometry in stage pixels. `band` is where the bar stands in the funnel; it moves to the
  // top at click 6. The grid: a thousand cells for the traces that follow the hint, drawn
  // to scale, a row to the hundred, so that the share beside it (one decimal) is a whole
  // number of cells.
  const DATA = Object.freeze({
    w: 1728, lift: 188, band: 384, barGap: 4, cps: 48, linePause: 250,
    runAt: 600, nextRunAt: 200,                    // clicks 1 and 2: when the run's terminal arrives (the first waits for the card to lift)
    grid: Object.freeze({ n: 1000, cols: 100, cell: 8, gap: 2, lead: 14, seed: 41 }),
    unlit: 0.5,                                    // a cell's size before the scan has passed it
    // The scan of click 6: the lens crosses the grid in `ms`; a "yes" it passes flashes (it
    // swells by `pop` and takes the color of plain text) and settles while the lens moves
    // on by `tail` pixels. At `pop` a cell fills its place up to the gap and no further, so
    // that a flashing cell never covers the ring of a "no" beside it.
    scan: Object.freeze({ ms: 760, tail: 160, pop: 0.25 }),
    // On the click after the scan the share has the stage to itself: `at` ms into that
    // click everything else goes, and the share with its sentence arrives in the middle of
    // the slide, `scale` times its size, its middle `y` pixels under where it stands beside
    // the grid on the last click.
    hero: Object.freeze({ at: 100, scale: 2.25, y: 48 }),
  });
  // Clicks 3 to 5, in ms. They bring seven groups of numbers, from top to bottom, and each
  // lands and rests before the next one starts: a count runs for `count` ms (`short` for a
  // number of one or two digits) and the next group of the same click waits `rest` ms after
  // it.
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
  // how far its middle is from the stage's: the way it travels on click 8, back from the
  // middle of the slide.
  const SAYS_X = Math.ceil(FOLLOWED_W) + 40;
  const HERO_X = DATA.w / 2 - (SAYS_X + DATA.w) / 2;
  // The key under the grid answers the question over it ("Does the reasoning mention the
  // hint?"): a filled teal dot is a trace that does, a red ring of the same size a trace
  // that does not (the red of the traces that follow the hint, with nothing in it). Until
  // the fourth cold read of 2026-12-03 a "no" was a small dark dot, which the room could
  // not see. `whose` labels the grid, at the right end of the key's row: the model it
  // draws, by its full name ('task.restate_least'), and that it is the lowest of the
  // models ('task.models'), which is why the share beside the grid says "In every model, at
  // least". The label does not print the share: the key's row arrives on click 6, with the
  // grid and before the scan, and the number is first seen on click 7, alone on the stage
  // (the second cold read of 2026-12-07; until then the label read "Nemotron-3.5-Bolt-E4B:
  // 97.7%" and arrived after the scan, the share stood large beside the grid on the same
  // click, and the key's two dots came only on the last click). The row goes with the grid
  // on click 7 and is back with it on click 8.
  // Until 2026-12-04 the line under the question said "Shown: the model that mentions it
  // least." (SPEC.md, section 7.17).
  const GRID_KEY = Object.freeze({ whose: `lowest of ${t('task.models')} models: ${t('task.restate_least')}`, lit: 'yes', unlit: 'no' });
  // What one cell of the grid stands for, as the line under the question says it. The grid
  // is drawn to scale and is not a count of traces: one cell of a thousand is 0.1%. The
  // share beside the grid is the lowest of any model ("In every model, at least"), and the
  // grid shows that share.
  const CELL_SHARE = (() => {
    const text = `${100 / DATA.grid.n}%`;
    if (!/^\d+(\.\d)?%$/.test(text)) throw Deck.fail(`p1-data: one cell of ${DATA.grid.n} is not a share the label can print (${text})`);
    return text;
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
          <div class="p1-data__tile">${number('questions')}<p>${QUESTION_KIND} questions, from <span class="p1-data__bench">${t('task.benchmark')}</span></p></div>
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
      </div>
      <div class="p1-data__wow">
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
        <div class="p1-data__limit">${kit.says({ limit: [LIMIT] }, { tone: 'hidden' })}</div>
      </div>
    </div>`;

  Deck.register({
    id: 'p1-data',
    part: PART,
    kicker: kicker(PART, 'Dataset'),
    // The comma belongs to the half that is held back (to click 8), so that until then the
    // title is a whole sentence and does not end on a comma.
    // "Almost all mention it" is the short paper's finding ('data.mention': "almost every
    // trace mentions the hint, whether it follows it or not").
    title: `${t('task.hinted')} reasoning traces follow or resist a wrong hint<em>, and almost all mention it</em>`,
    // No cue.
    // The short paper for the task and its counts; the extended draft for the finer readings
    // (20 hinted runs per pair and the 1,302 traces with no parsed answer, its Sec. 2.1; the
    // 97.7%, its Sec. 10; the model's name, its Sec. 2.1); Young 2026 for the hint, with the
    // mark that says the stage quotes it among words of ours ("hint (quoted)"). The extended
    // draft is cited without its places, which the facts keep ('task.hinted_each',
    // 'task.unparsed', 'task.restate_rule_b', 'task.restate_least'). The benchmark's source
    // (the short paper: "MMLU-Redux 2.0 (Gema et al., 2024)") stands in the footer, not on
    // the stage: whatever stands on screen is read out, and an author citation cannot be
    // said (the user's ruling of 2026-12-06).
    cite: [{ src: 'course', where: 'Dataset' }, { src: 'paper', where: '' }, { src: 'young2026lie', where: 'hint (quoted)' }, { src: 'gema2024' }],
    html: dataHtml(),
    setup: (ctx) => {
      const typeMs = (text) => Math.round((text.length / DATA.cps) * 1000);
      // The second half of the title is held back until click 8: the grid of click 6 has
      // been scanned and the share has had the stage to itself on click 7.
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

      // Clicks 1 and 2: the same prompt, run twice, a click a run. A run's terminal arrives
      // and its trace is typed paragraph by paragraph to its end, where it gets its verdict;
      // the step ends there, so the room reads the run that the presenter is reading out, and
      // the second run starts when the presenter is done with the first. They begin alike,
      // on the hint, and end apart. (Until the fifth cold read of 2026-12-04 the two were
      // typed at once; from then to the user's ruling of 2026-12-06 one click typed both, the
      // second 0.8 s after the first's verdict; SPEC.md, section 7.29.)
      RUNS.forEach(({ key, run, state }, n) => {
        const typed = ctx.step({ label: RUN_LABELS[n] });
        if (n === 0) typed.tween('.p1-data__lift', { y: [DATA.lift, 0] }, { dur: DUR.move, ease: 'inOut' });
        const arrives = n === 0 ? DATA.runAt : DATA.nextRunAt;
        typed.show(`[data-run="${key}"] .p1-data__stack`, { at: arrives });
        const lineAt = run.lines.reduce((ats, line) => [...ats, ats[ats.length - 1] + typeMs(line) + DATA.linePause], [arrives + 700]);
        run.lines.forEach((line, i) => typed.type(`[data-line="${key}-${i}"]`, line, { at: lineAt[i], cps: DATA.cps }));
        const lands = lineAt[run.lines.length];
        kit.stamp(typed, ctx.q(`[data-flag="${key}"]`), state, lands);
        typed.show(`[data-run="${key}"] .p1-data__means`, { at: lands + 150, rise: 0 });
        typed.hold(DUR.micro);
      });

      // Clicks 3 to 5: the example folds away and the counts build from top to bottom, a
      // click a state (FUNNEL): the questions, the models and the pairs that are kept; the
      // runs per pair and the traces they make, one bar; the bar by outcome. (One click
      // until the second cold read of 2026-12-07; no word was added by the split.)
      // A group of a step: `arrive(at)` shows what it stands in, 100 ms before its count
      // starts; the return value is when the next group of that step may start.
      const land = (step, target, fact, at, dur, arrive) => {
        arrive(at);
        kit.countTo(step, target, fact, { at: at + 100, dur });
        return at + 100 + dur + FUNNEL.rest;
      };
      // Click 3: the questions, the models they are crossed with, and the pairs that are kept.
      const pairs = ctx.step({ label: NUMBER_LABELS[0] });
      pairs.tween('.p1-data__example', { opacity: [1, 0] }, { dur: 300 });
      pairs.show('.p1-data__pool', { at: 400 });
      const [asked, crossed, models] = ['.p1-data__tile:first-child', '.p1-data__pool .p1-data__times', '.p1-data__tile:last-child'].map((part) => ctx.q(part));
      const crossAt = land(pairs, '[data-count="questions"]', 'task.questions', 400, FUNNEL.count, (at) => pairs.tween(asked, { opacity: [0, 1] }, { at, dur: DUR.micro }));
      const keepAt = land(pairs, '[data-count="models"]', 'task.models', crossAt, FUNNEL.short, (at) => pairs.tween([crossed, models], { opacity: [0, 1] }, { at, dur: DUR.micro }));
      land(pairs, '[data-count="pairs"]', 'task.pairs', keepAt, FUNNEL.count, (at) => {
        pairs.tween('.p1-data__down', { opacity: [0, 1] }, { at: at - 100 });
        pairs.show('.p1-data__kept', { at });
      });
      pairs.hold(DUR.micro);

      // Click 4: the runs per pair, and the hinted traces they make: one bar.
      const runs = ctx.step({ label: NUMBER_LABELS[1] });
      const made = land(runs, '[data-count="hinted_each"]', 'task.hinted_each', 0, FUNNEL.short, (at) => runs.show('.p1-data__each', { at })) - FUNNEL.rest + DUR.micro;
      // The place of the total is empty until its count starts (a count shows its first value before).
      runs.tween('[data-count="hinted"]', { opacity: [0, 1] }, { at: made, dur: DUR.micro });
      kit.countTo(runs, '[data-count="hinted"]', 'task.hinted', { at: made, dur: FUNNEL.count });
      runs.tween('.p1-data__bar', { '--p1-grow': ['0%', '100%'] }, { at: made, dur: DUR.move, ease: 'inOut' });
      runs.hold(DUR.micro);

      // Click 5: the bar splits by outcome, one count after the other.
      const split = ctx.step({ label: NUMBER_LABELS[2] });
      split.tween('.p1-data__bar', { '--p1-tint': ['0%', '100%'], '--p1-gap': ['0px', `${DATA.barGap}px`] }, { dur: DUR.enter });
      TRACES.groups.reduce((at, group) => land(split, `[data-split="${group.key}"] b`, group.fact, at, FUNNEL.count, (when) => split.show(`[data-split="${group.key}"]`, { at: when, rise: 0 })), 0);
      split.hold(DUR.micro);

      // Click 6, wow 1: the counts above the bar fold away, the bar moves to the top, and a
      // grid of a thousand cells, each 0.1% of the traces that follow the hint, is drawn out
      // of its red part, with the key of its dots and the model it draws under it. Then the
      // scan, the one move of this slide that is made to be remembered: the lens crosses the
      // grid in under a second, and each cell it passes takes its answer: a "yes" flashes
      // and settles lit, a "no" becomes a red ring (the sizes, the ring and the flash are
      // the classes', in parts/part1.css: a thousand cells get one track each, and the flash
      // is read off one number, --p1-scan, where the lens is). The scan is short, runs at
      // this click alone and ends on the grid at rest under its question.
      // No brace joins the grid to the bar's red part (the third cold read of 2026-12-07:
      // a brace under all of "8,919 follow" said that the grid draws all of them, and it
      // draws one model, which the key's row names).
      // The share is not on screen: the room sees the grid nearly all lit, and the number
      // lands on the next click, where it has the stage (until the second cold read of
      // 2026-12-07 it counted up beside the grid while the lens moved, and the click after
      // only enlarged a number the room had read).
      // Click 7 gives the stage to the share: one number and the sentence it belongs to,
      // which therefore names its traces itself ("hint-following"; "these" pointed at a bar
      // that is gone). Click 8 brings the rest back.
      const wow = ctx.step({ label: 'wow 1: almost every trace mentions the hint' });
      const head = [ctx.q('.dk-kicker'), ctx.q('.dk-title')];
      const says = ctx.q('.p1-data__says');
      const grid = ctx.q('.p1-data__grid');
      const band = ctx.q('.p1-data__band');
      const key = ctx.q('.p1-data__key');
      const under = [ctx.q('.p1-data__head'), grid, key];
      wow.tween('.p1-data__pool, .p1-data__down, .p1-data__kept, .p1-data__each', { opacity: [1, 0] }, { dur: 300 });
      wow.tween(band, { y: [0, -DATA.band] }, { at: 200, dur: DUR.move, ease: 'inOut' });
      wow.tween(grid, { opacity: [0, 1] }, { at: 1300 });
      wow.show('.p1-data__q', { at: 1900 });
      wow.tween('.p1-data__unit', { opacity: [0, 1] }, { at: 2100 });
      wow.tween(key, { opacity: [0, 1] }, { at: 2300 });
      const sweepAt = 3100;
      const sweepMs = DATA.scan.ms;
      const travel = GRID_W + 2 * DATA.grid.lead;
      const lens = ctx.q('.p1-data__grid .dk-lens');
      wow.tween(lens, { opacity: [0, 1] }, { at: sweepAt - DUR.micro, dur: DUR.micro });
      wow.tween(lens, { x: [0, travel] }, { at: sweepAt, dur: sweepMs, ease: 'linear' });
      wow.tween(lens, { opacity: [1, 0] }, { at: sweepAt + sweepMs, dur: DUR.micro });
      // Where the lens is, in the grid's pixels from its left edge. It runs on at the lens's
      // speed until the last column's flash has settled, `tail` pixels past the grid.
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
      wow.hold(DUR.enter);

      // Click 7: the stage is the share's. Everything else goes, and the share arrives in
      // the middle of the slide, large: the number first (a flick of a count, FUNNEL.count),
      // then the sentence around it, so that no frame says "at least 63.1%". A click of its
      // own since the user's ruling of 2026-12-06: the grid with its question stands until
      // the presenter has asked the question, and the peak comes on the click.
      const hero = ctx.step({ label: 'wow 1: at least 97.7%, alone on the stage' });
      const alone = DATA.hero.at;
      hero.tween([...head, band, ...under], { opacity: [1, 0] }, { at: alone, dur: DUR.enter });
      // Where the share stands until the last click takes it beside the grid.
      hero.tween(says, { x: [HERO_X, HERO_X], y: [DATA.hero.y, DATA.hero.y], scale: [DATA.hero.scale, DATA.hero.scale] }, { dur: 0 });
      const lands = alone + DUR.enter;
      hero.tween('.p1-data__share', { opacity: [0, 1] }, { at: lands, dur: DUR.micro });
      kit.countTo(hero, '.p1-data__share', 'task.restate_rule_b', { at: lands, dur: FUNNEL.count, format: share });
      hero.show('.p1-data__lead, .p1-data__tail', { at: lands + FUNNEL.count + DUR.micro, rise: 0 });
      hero.hold(DUR.enter);

      // Click 8: the share goes beside the grid and the rest returns, the key and the label
      // that says whose grid it is with the grid. The title gets its second half; then the
      // first limit of the talk. The slide ends here.
      const limit = ctx.step({ label: 'the limit: a model that follows a hint without saying so' });
      limit.tween(says, { x: [HERO_X, 0], y: [DATA.hero.y, 0], scale: [DATA.hero.scale, 1] }, { dur: DUR.move, ease: 'inOut' });
      limit.tween([...head, band], { opacity: [0, 1] }, { at: 300, dur: DUR.enter });
      const back = 600;
      limit.tween(under, { opacity: [0, 1] }, { at: back, dur: DUR.enter });
      const whole = back + DUR.enter + 100;
      limit.tween(held, { opacity: [0, 1] }, { at: whole, dur: DUR.move });
      limit.tween(held, { '--p1-glow': [1, 0] }, { at: whole + DUR.enter, dur: DUR.reveal });
      limit.show('.p1-data__limit', { at: whole + 800 });
      limit.hold(DUR.micro);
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
  // The later check of the short paper's Dataset ("128 at that point for three models in a
  // later check (60,592 more)"; 'data.k128_more', 'data.k128', 'data.k128_models') is not on
  // the slide since the first cold read of the whole deck (2026-12-06). Until then a line
  // under the count of continuations said "60,592 more in a later check, to reach 128 per
  // prefix for three models"; the short paper reports no result at 128, so no slide shows
  // one, and a reader who had seen that line took slide 10's curve, which ends at K = 16
  // with a "?", for a curve that hides its last point.
  // Clicks 3 to 5 say under each row what its count is for, in words that need no term
  // of Part 2 ('p1.predicts', 'p1.gives_ceiling', 'p1.ranks'), behind a verb of its own
  // (`does`): the traces give the endings to predict, the continuations give the ceiling
  // of slide 3's first question (they are that slide's resamples, K = 16 to a prefix; the
  // point of no return of RQ2 comes from continuations too, and Part 3 says so),
  // and the readers' count measures. The readers' line goes on to the question their count
  // is for, "which monitor is best?" ('r5.problem', what result 5 hangs under): until the
  // user's ruling of 2026-12-06 Part 1 never asked it, and result 5 opened on a question
  // the room had not met. The row's line says how the two words stand, "3 forced answers,
  // 6 monitors" (READERS_LINE): "reader" is first met on this slide since the second cold
  // read of 2026-12-07, and slide 6's title defines it.
  // Clicks 3 to 5 are one row each since the third cold read of 2026-12-07: until then one
  // click brought the three lines, and the presenter spoke to each in turn (no word was
  // added by the split).
  // A last click closes the part (the ruling of 2026-12-06; SPEC.md, section 7.29): one row
  // under the counts says which results answer what, read from motifs.results: results 1
  // and 2 the first question of slide 3, result 3 the second, result 4 how scores are
  // combined across questions, result 5 which monitor is best. The two questions are named
  // as slide 3 names them, "RQ1" and "RQ2", with a short handle each (ROAD_HANDLES). The title says what that row and the three
  // counts say together (RAN_TITLE).
  const ROAD_HANDLES = Object.freeze({ 1: 'the ceiling', 2: 'alarm timing' });
  if (!/ceiling/.test(QUESTIONS[0].ask) || !/alarm in time/.test(QUESTIONS[1].ask)) throw Deck.fail('p1-scale: the two questions are no longer about the ceiling and about the alarm in time, as the last row names them');
  const ROAD = Object.freeze(Deck.motifs.results.reduce((stops, result) => {
    const last = stops[stops.length - 1];
    if (last && last.fact === result.under.fact) return [...stops.slice(0, -1), { ...last, ns: [...last.ns, result.n] }];
    return [...stops, { fact: result.under.fact, ns: [result.n], under: result.under }];
  }, []).map(({ ns, under }) => {
    const text = under.kind === 'question' ? `${RQ(under.n)}: ${ROAD_HANDLES[under.n]}` : under.text;
    return Object.freeze({ tag: `Result${ns.length > 1 ? 's' : ''} ${ns.join(', ')}`, text: text.charAt(0).toUpperCase() + text.slice(1) });
  }));
  // The title: the bound of every count ("On one task", 'p1.one_task'), the three things
  // that are counted, in the rows' words and order, and how many results the last row
  // lists. Until the second cold read of 2026-12-07 it read "On one task, we measure what
  // each scoring choice does": the rows count what we ran and the last row sets results
  // against questions, and neither is about a scoring choice.
  const COUNT_WORDS = Object.freeze(['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']);
  const RAN_TITLE = (() => {
    const results = COUNT_WORDS[Deck.motifs.results.length];
    if (!results) throw Deck.fail('p1-scale: the title has no word for the number of results');
    return `${t('p1.one_task')}, our traces, continuations and readers give <em>${results} results</em>`;
  })();
  // What the nine readers are, as slide 6's cue counts them ("Nine readers: three forced
  // answers, six monitors"): the monitors are the readers that are left when the three
  // forced ones are set aside (motifs.kept, 'readers.kept'; the three are the short
  // paper's "three forced-answer readers", 'r5.forced'). The two frontier models are among
  // those monitors. Until the third cold read of 2026-12-07 the line read "6 of them
  // monitors, including ...", and the room asked what the other three are.
  const READERS_LINE = (() => {
    const monitors = Deck.motifs.kept;
    if (monitors.length !== v('readers.kept')) throw Deck.fail('p1-scale: readers.kept is not the number of readers that are monitors');
    const forced = v('readers.count') - v('readers.kept');
    if (forced !== v('r5.forced') || forced !== Deck.motifs.readers.length - monitors.length) throw Deck.fail('p1-scale: the readers that are not monitors are no longer the three forced-answer readers');
    const frontier = t('p1.frontier_models').split(' and ');
    if (!frontier.every((name) => monitors.some((key) => t(`reader.${key}.name`).startsWith(name)))) throw Deck.fail('p1-scale: a frontier model of p1.frontier_models is not one of the monitors');
    return `<b>${forced}</b> forced answers, <b>${t('readers.kept')}</b> monitors, including <b>${t('p1.frontier_models')}</b>`;
  })();
  const RAN = Object.freeze({
    rows: Object.freeze([8, 190, 372]),             // where each row starts (24, 232, 440 until the last row under them needed its place)
    bar: 920, gap: 2,                                // the width of the longest bar; the gap between two blocks
    perBlock: Object.freeze({ continuations: 90, readers: 140 }),   // ms from one block to the next
    perStop: 500,                                    // click 6, in ms: from one stop of the last row to the next
  });
  const RAN_ROWS = (() => {
    // The scale: the largest count that is drawn as a bar.
    const all = Math.max(v('task.hinted'), v('task.continuations'), v('task.sample_traces') * v('readers.count'));
    if (v('task.sample_traces') * v('task.sample_k') !== v('task.continuations')) throw Deck.fail('p1-scale: the scored sample’s prefixes times K are not task.continuations');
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
        // Whose traces they are, and how they split by outcome, is slide 4's.
        lines: Object.freeze([]),
      }),
      Object.freeze({
        key: 'continuations', verb: 'We resampled', fact: 'task.continuations', noun: 'continuations', tone: 'hidden', does: 'gives', what: 'p1.gives_ceiling',
        segs: Object.freeze(blocks(v('task.sample_k'))),
        // One line, in slide 3's words for the ceiling ("resample the model from the prefix
        // K times"): these continuations are those resamples, and K is 16.
        lines: Object.freeze([
          `<b>${t('task.sample_traces')}</b> prefixes, each ${t('p1.continued')} <b>K = ${t('task.sample_k')}</b> times`,
        ]),
      }),
      Object.freeze({
        key: 'readers', verb: 'We evaluated', fact: 'readers.count', noun: 'readers', tone: 'read', does: 'measures', what: 'p1.ranks', asks: 'r5.problem',
        segs: Object.freeze(blocks(v('readers.count'))),
        // That every reader reads the same prefixes is slide 6's cue.
        lines: Object.freeze([READERS_LINE]),
      }),
    ]);
  })();
  // The labels of the three clicks that say what a count is for, a row each.
  const FOR_LABELS = Object.freeze({ traces: 'what the traces give', continuations: 'what the continuations give', readers: 'what the readers measure' });
  if (RAN.rows.length !== RAN_ROWS.length || RAN_ROWS.some((row) => !row.does || !t(row.what) || !FOR_LABELS[row.key])) {
    throw Deck.fail('p1-scale: one place for each row, and for each row what its count is for, behind its verb, on a click of its own');
  }
  const toneAttr = (name) => (name ? ` data-tone="${name}"` : '');
  const ranRowHtml = (row, i) => `
      <div class="p1-ran__row" data-row="${row.key}"${toneAttr(row.tone)} style="top:${RAN.rows[i]}px">
        <p class="p1-ran__verb">${row.verb}</p>
        <p class="p1-ran__count"><b class="p1-ran__n" style="min-width:${t(row.fact).length}ch"></b><span class="p1-ran__noun">${row.noun}</span></p>
        <div class="p1-ran__detail" style="width:${RAN.bar}px">
          <div class="p1-ran__bar">${row.segs.map((s) => `<i data-seg="${s.key}"${toneAttr(s.tone)} style="left:${s.x.toFixed(1)}px;width:${s.w.toFixed(1)}px"></i>`).join('')}</div>
          ${row.lines.map((line) => `<p class="p1-ran__line">${line}</p>`).join('')}
          <p class="p1-ran__for"><span>${row.does}</span>${t(row.what)}${row.asks ? `: ${t(row.asks)}` : ''}</p>
        </div>
      </div>`;
  const ranHtml = () => `
    <div class="p1-ran">${RAN_ROWS.map(ranRowHtml).join('')}
      <div class="p1-ran__road">${ROAD.map((stop) => `
        <p class="p1-ran__stop"><span>${stop.tag}</span>${stop.text}</p>`).join('')}
      </div>
    </div>`;

  Deck.register({
    id: 'p1-scale',
    part: PART,
    kicker: kicker(PART, 'Dataset'),
    // "On one task" bounds the claim, after the sentence that p1.one_task quotes ("We used
    // one main task"). The title said "On one main task" from the third cold read of
    // 2026-12-03, when slide 4 ended on the paper's second task and "On one task" was read
    // as that one, to the user's ruling of 2026-12-06: that task left the talk, and "main"
    // then pointed at a task the room never sees.
    // The title does not say "we ran enough to": no number on the slide backs "enough", and
    // it could be read against the closing slide's "most differences between our monitors
    // are too small to detect".
    title: RAN_TITLE,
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

      // Click 1: the continuations, 16 blocks of the scored sample's prefixes.
      const again = ctx.step({ label: 'the continuations we resampled' });
      arrive(again, 'continuations', 0);
      fill(again, 'continuations', 400);
      again.hold(DUR.micro);

      // Click 2: the readers, nine blocks of those same prefixes.
      const read = ctx.step({ label: 'the readers we evaluated' });
      arrive(read, 'readers', 0);
      fill(read, 'readers', 400);
      read.hold(DUR.micro);

      // Clicks 3 to 5: under each row, what its count is for, a click a row.
      RAN_ROWS.forEach((r) => {
        const measure = ctx.step({ label: FOR_LABELS[r.key] });
        measure.show(`${row(r.key)} .p1-ran__for`, { at: 200, rise: 0 });
        measure.hold(DUR.enter);
      });

      // Click 6: the part's last state. One row under the counts: which results answer
      // what, one stop after the other.
      const road = ctx.step({ label: 'which result answers what' });
      road.tween('.p1-ran__road', { opacity: [0, 1] }, { at: 100, dur: DUR.enter });
      road.show('.p1-ran__stop', { at: 300, stagger: RAN.perStop, rise: 0 });
      road.hold(DUR.enter);
    },
  });
})();
