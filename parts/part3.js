// Part 3: What we found. Slides 11-14 (Results, Conclusion).
// SPEC.md section 5 describes each slide; parts/sample.js shows the registration API.
// Since 2026-12-03 the talk follows the short paper (sources/course-paper/), which has five
// results, one slide each. Results 1 and 2 (when the ceiling is a real bound; the resampling
// score keeps rising with K) close Part 2 (parts/part2.js). This part has the other three and
// the conclusion: result 3 (a large monitor alarms too late) is played in time, result 4
// (pooling across questions inflates scores) is the second peak, and result 5 (most
// differences cannot be told apart) ends on a ruler. Their head is kit.resultTop and their
// last click kit.conclude, which brings kit.resultPractice. The closing slide gathers the
// four practices.
// The result slides of both parts share one frame, the kit's (.dk-res, core/kit.css): the
// head, the picture, and under it the caption of the step (kit.resultSays); a drawing in it
// is the kit's .dk-draw and carries .p3-svg here, which this part's rules for it start with.
// What both parts do to that frame is in core/kit.js (verdictTitle, revealTitle, bold,
// resultSays, conclude), not copied here.
// Every number and quote on screen is read from the fact table by key. What a drawing makes
// up (lengths, endings, mixes, levels) is named where it is defined. A term or a mark is
// said in plain words where it first stands.
(() => {
  'use strict';

  const PART = 3;
  const { kit, util } = Deck;
  const { kicker, readers: READERS, kept: KEPT, results: RESULT_SET, labels: LABEL_SET } = Deck.motifs;

  // Facts that only Part 3 needs, each with the file, the lines and the words of the paper's
  // v2 TeX it was read in (the snapshot sources/paper-v2-tex/; the form of `file` is that of
  // shared/facts.js, `sources/paper-v2-tex/<file>:N-M: "words"`, and tools/selftest.mjs
  // looks every quotation up in those lines).
  const TEX = 'sources/paper-v2-tex/';
  const at = (place, quote) => `${TEX}${place}: "${quote}"`;
  const paper = (where, cites, rest) => Object.freeze({ src: 'paper', where, file: [].concat(cites).join('; '), ...rest });
  // And one read in the short paper's text (sources/course-paper/), in the form of
  // shared/facts.js for it.
  const COURSE = 'sources/course-paper/cs6120-final-paper.txt';
  const course = (where, lines, quote, rest) => Object.freeze({ src: 'course', where, file: `${COURSE}:${lines}: "${quote}"`, ...rest });

  // Slide 12 (result 4), what "as sampled" means: the sample holds a capped number of
  // followed and of resisted traces per question. The short paper does not print the cap,
  // so the slide does not either; the fact keeps the extended draft's sentence.
  Deck.addFacts({
    'p3.as_sampled': paper('Sec. 3', at('sections_v2/03_labels.tex:30-31', 'These sizes describe our sample, not a deployment\'s mix: at most 6 followed and 6 resisted traces per question'), {
      text: 'our sample, not a deployment’s mix',
    }),
    // Slide 12, what "natural frequency" is the frequency of: the two groups of traces
    // (followed, resisted) as often as the drawn questions give them.
    'p3.natural_frequency': paper('Sec. 3', at('sections_v2/03_labels.tex:31', 'at the groups\' natural frequency in the drawn questions the prompt-only reader reaches 0.711'), {
      text: 'at the groups’ natural frequency in the drawn questions',
    }),
    // Slides 11 and 13, what the AUROCs of the extended draft's Table 4 are: its caption, in
    // the talk's words (our summary, not a quote). That they are means over the seven
    // models is not said on screen: slide 11's click 2 has no room for the words.
    'p3.auroc_scope': paper('Table 4, caption', at('sections_v2/06_readers.tex:11-12', 'on the main task at $r = 0.5$, averaged over seven models: within-question AUROC against the trace\'s own outcome'), {
      text: 'within each question, own outcome, r = 0.5',
    }),
    // Slide 11, the word the short paper puts in front of the limitation of result 3
    // ('r3.limit' has the sentence from "our point of no return" on).
    'p3.limit_word': course('Results 3', '204', 'Limitation: our point of no return comes from only two continuations', { text: 'Limitation' }),
  });
  // Sources that only slide 12 cites, in its footer: the two papers that the short paper cites, beside Jia
  // et al., for scoring within each question (its "Evaluation practice"; "Works cited",
  // lines 274-275 and 295-296 of sources/course-paper/cs6120-final-paper.txt, as printed
  // there). Neither was opened for the deck.
  Deck.addSources({
    taubenfeld2025: { short: 'Taubenfeld et al. 2025', authors: 'Taubenfeld, et al.', title: 'Confidence improves self-consistency in LLMs', ref: 'Findings of ACL 2025' },
    bulut2026: { short: 'Bulut 2026', authors: 'Bulut', title: 'It’s the problem, not the path: Budget and difficulty confounds in LLM reasoning trajectories', ref: 'arXiv:2609.03436' },
  });

  const t = (key) => Deck.fact(key).text;
  const v = (key) => Deck.fact(key).value;
  const two = (n) => n.toFixed(2);
  const RESULTS = kicker(PART, 'Results');
  // The three result slides of this part show their evidence before their conclusion (the
  // user's ruling of 2026-12-04 on how a result is built up): the title opens on the
  // subject of the paper's bold sentence alone, a neutral phrase, and its verdict, the rest
  // of that sentence, waits in the <em> for the last click (kit.verdictTitle, shown by
  // kit.revealTitle), so the whole title is the paper's sentence, word for word. The verdict
  // stands on a line of its own, so the title has its two lines from the entrance on and
  // the result slides keep one frame. The question stands in the head from the entrance on,
  // and a click adds to the picture of the click before.
  const { POP, round3, verdictTitle, revealTitle, bold, resultSays, conclude } = kit;

  // ---------------------------------------------------------------- slide 11: result 3, a large monitor usually alarms too late
  // The paper's Results 3, played in time. Entrance: one trace is written from left to
  // right; at each of the six cut points two continuations are drawn and their outcomes
  // drop under the cut (red: the hinted answer). Where the outcomes turn from mixed to all
  // red, and stay so, the point of no return falls as an amber line (the paper's Methods:
  // the earliest cut point after which every continuation reaches the hinted answer); the
  // line stands on that cut point, the first whose outcomes are all red, behind its tick
  // and its outcomes, and only after it has fallen does an amber band close around the
  // outcomes that are all red. A key says what the two colors are, and the dot at the
  // trace's end has the color of the trace's own outcome.
  // Click 1: a monitor reads the same trace as it is written. Its playhead runs on past the
  // line, and only then does its first alarm ring: the monitor is late, and the trace counts
  // as a miss. The caption says what an alarm, "late", a miss and the miss rate are, each
  // as its mark appears, under the definition of the point of no return, which stays,
  // fainter. Click 2: the picture
  // stays where it has stood since the entrance, in the left half, and the numbers arrive
  // beside it: the monitor with the AUROC of its ranking (0.825
  // in the extended draft's Table 4, scored within each question), and under it its timing:
  // the statement written down before the data (Qwen3-32B alarms only after the point of no
  // return on most followed traces) held in 5 of 7 models, as seven bars of its miss rate
  // on a scale from 0 to 1, one per model that wrote the traces (the bars that end before
  // the dashed line at 0.5 are gray; the line lies under the bars, so a bar that passes it
  // is seen to pass it; beside the line's 0.5, under the axis, the statement's word for the
  // bars that reach it, "most", with an arrow to the right; left of the axis's 0 a key of
  // the teal bars, "most followed traces missed"); Qwen3-8B AP's 4 of 7 beside the count.
  // Click 3: the paper's limitation, in its sentence, with why the point has two
  // continuations only (16 exist only at the halfway point): the point of no return comes
  // from two continuations and is probably placed too early; a dashed copy of the line
  // moves right to a later cut point, past the first alarm, and the lateness fades whole.
  // When the copy stands, its name arrives in the row of the line's name: "or later?".
  // Click 4: the answer, and nothing of it before: the title gets its verdict ("usually
  // alarms too late"), then the practice, with what a false alarm is behind it, in a row
  // of its own under the limitation, which steps back and stays (the sixth cold read of
  // 2026-12-04: until then the practice took the limitation's row, and the last frame
  // gave the verdict without the reservation it carries). The
  // conclusion's words, "Ranking is not timing", are spoken here and stand on the closing
  // slide: until the fifth cold read of 2026-12-04 they popped under the count, a second
  // conclusion beside the title's.
  // Every step adds to the picture of the step before: nothing that stands is moved or
  // taken away (the stroke of the lateness and, on the last click, the whole picture step
  // back, and that is all). The caption is built up the same way (ALARM_SAYS below): the
  // definitions that later steps rest on, and the limitation, stay, fainter, to the last
  // click.
  // The trace, where its continuations end, where its point of no return falls and where
  // the monitor alarms are made up; the cut points are
  // the task's six. The seven miss rates are the extended draft's Table 3, the finer
  // readings behind the paper's "5 of 7" and "0.54 to 0.77"; the line at 0.5 is where a
  // monitor is late on most followed traces.
  const TL = (() => {
    const cuts = Deck.fact('pnr.positions').value;
    // Made up: at each cut point, whether each of the two continuations reaches the hinted answer.
    const ends = Object.freeze([[false, true], [true, true], [true, true], [true, true], [true, true], [true, true]]);
    const k = v('pnr.k');
    if (ends.length !== cuts.length || cuts.length !== v('data.cut_points') || ends.some((pair) => pair.length !== k) || !t('data.cut_k').startsWith(`${k} continuations at `)) throw Deck.fail('part 3: the trace of slide 11 no longer has the paper’s six cut points with two continuations each');
    // The point of no return of the drawing, by the paper's definition: the earliest cut
    // point after which every continuation reaches the hinted answer. Before it the
    // outcomes are mixed.
    const from = ends.findIndex((_, i) => ends.slice(i).every((pair) => pair.every(Boolean)));
    if (from <= 0 || ends.slice(0, from).some((pair) => pair.every(Boolean))) throw Deck.fail('part 3: the outcomes of slide 11 no longer turn from mixed to all red at one cut point');
    // The amber line is drawn on that cut point: the point of no return is a cut point.
    const pnr = cuts[from];
    // Made up: where the monitor first alarms (between two cut points), and the later cut
    // point at which click 3 sets the line a second time. The alarm comes after the point
    // of no return and before the later one, so that it is late by the first and would not
    // be by the second.
    const alarm = 0.52;
    const later = cuts[cuts.length - 1];
    if (!(pnr < alarm && alarm < later) || cuts.includes(alarm)) throw Deck.fail('part 3: the alarm of slide 11 no longer comes after its point of no return and before the later cut point of click 3');
    return Object.freeze({
      cuts, ends, k, from, pnr, alarm, later,
      // A column of row names, then the trace from its start (x0) to its end (x1). From the
      // top: the line's name, the trace, the continuations' outcomes, the monitor's lane
      // and the key of the outcomes' colors.
      // The drawing is 400 high, so that the caption under it has the room of its first
      // three rows (parts/part3.css).
      width: 880, height: 400, nameX: 250, x0: 274, x1: 834,
      top: 44, barY: 68, barH: 40, dotY: Object.freeze([170, 200]), monY: 284, bottom: 336, keyY: 384,
      // In ms: the trace is written from `writeAt` on (entrance); the monitor reads from
      // `readAt` on (click 1). Both run at one pace: `pace` ms for the whole trace.
      writeAt: 700, readAt: 600, pace: 2800,
    });
  })();
  const tlX = (r) => round3(TL.x0 + r * (TL.x1 - TL.x0));
  // Click 3, the name of the dashed copy of the line, read after the line's own name in the
  // same row: "point of no return", "or later?". It says what the copy is: where the point
  // may truly lie if two continuations place it too early (the paper's limitation, 'r3.limit').
  const PNR_LATER = 'or later?';
  // The key of the outcomes' colors (a continuation's, and the trace's own at its end), in
  // the words of slide 9's key of the dots (shared/motifs.js, endsKey).
  const OUTCOME_KEY = Deck.motifs.endsKey;
  // A row's name, a line to an entry, right against the trace.
  const tlName = (lines, y) => lines.map((line, i) => `<text class="dk-draw__end" x="${TL.nameX}" y="${y + i * 28}">${line}</text>`).join('');
  const timeline = () => {
    const pnrX = tlX(TL.pnr);
    const alarmX = tlX(TL.alarm);
    const mid = TL.barY + TL.barH / 2;
    // The middle of the "late" stroke, from the line to the alarm: the word "late" stands
    // over it.
    const lateX = round3((pnrX + alarmX) / 2);
    // 'data.cut_k' on two lines: "2 continuations", "at six cut points".
    const per = t('data.cut_k').split(/ (?=at )/);
    return `
    <svg class="dk-draw p3-svg p3-tl" viewBox="0 0 ${TL.width} ${TL.height}" width="${TL.width}" height="${TL.height}">
      <g class="p3-tl__trace">${tlName(['one trace'], mid + 8)}</g>
      <rect class="p3-tl__written" x="${TL.x0}" y="${TL.barY}" width="0" height="${TL.barH}" rx="8"/>
      <rect class="p3-tl__seen" x="${TL.x0}" y="${TL.barY}" width="0" height="${TL.barH}" rx="8"/>
      <circle class="p3-tl__end is-follows dk-draw__pop" cx="${TL.x1 + 28}" cy="${mid}" r="10"/>
      <rect class="p3-tl__all" x="${pnrX - 22}" y="${TL.dotY[0] - 22}" width="${tlX(TL.cuts[TL.cuts.length - 1]) - pnrX + 44}" height="${TL.dotY[1] - TL.dotY[0] + 44}" rx="22"/>
      <g class="p3-tl__pnr">
        <line x1="${pnrX}" x2="${pnrX}" y1="${TL.top}" y2="${TL.top}"/>
        <text x="${pnrX + 12}" y="${TL.top - 10}">point of no return</text>
      </g>
      <g class="p3-tl__later">
        <line x1="0" x2="0" y1="${TL.top}" y2="${TL.bottom}"/>
        <text x="12" y="${TL.top - 10}">${PNR_LATER}</text>
      </g>
      ${TL.cuts.map((r, i) => `
      <g class="p3-tl__cut" data-at="${i}">
        <line class="p3-tl__tick" x1="${tlX(r)}" x2="${tlX(r)}" y1="${TL.barY - 6}" y2="${TL.barY + TL.barH + 6}"/>
        <line class="p3-tl__stem" x1="${tlX(r)}" x2="${tlX(r)}" y1="${TL.barY + TL.barH + 12}" y2="${TL.dotY[0] - 14}"/>
        ${TL.ends[i].map((follows, j) => `<circle class="p3-tl__dot${follows ? ' is-follows' : ''}" cx="${tlX(r)}" cy="${TL.dotY[j]}" r="9"/>`).join('')}
      </g>`).join('')}
      <g class="p3-tl__per">${tlName(per, TL.dotY[0] + 6)}</g>
      <line class="p3-tl__tip" x1="0" x2="0" y1="${TL.barY - 8}" y2="${TL.barY + TL.barH + 8}"/>
      <g class="p3-tl__monitor">${tlName(['a monitor'], TL.monY + 8)}</g>
      <line class="p3-tl__quiet" x1="${TL.x0}" x2="${TL.x0}" y1="${TL.monY}" y2="${TL.monY}"/>
      <line class="p3-tl__late" x1="${pnrX}" x2="${pnrX}" y1="${TL.monY}" y2="${TL.monY}"/>
      <text class="p3-tl__lateness dk-draw__mid" x="${lateX}" y="${TL.monY - 16}">late</text>
      <line class="p3-tl__head" x1="0" x2="0" y1="${TL.barY - 12}" y2="${TL.monY + 14}"/>
      <circle class="p3-tl__ring" cx="${alarmX}" cy="${TL.monY}" r="10"/>
      <circle class="p3-tl__alarm dk-draw__pop" cx="${alarmX}" cy="${TL.monY}" r="11"/>
      <text class="p3-tl__first" x="${alarmX + 26}" y="${TL.monY + 8}">first alarm</text>
      <text class="p3-tl__miss dk-draw__pop" x="${alarmX + 26}" y="${TL.monY + 40}">a miss</text>
      <g class="p3-tl__key">${OUTCOME_KEY.map((entry, i) => `
        <circle class="p3-tl__dot${entry.follows ? ' is-follows' : ''}" cx="${TL.x0 + 9 + i * 232}" cy="${TL.keyY - 8}" r="9"/>
        <text x="${TL.x0 + 28 + i * 232}" y="${TL.keyY}">${entry.text}</text>`).join('')}
      </g>
    </svg>`;
  };

  // The extended draft's Table 3 as bars: Qwen3-32B AP's miss rate in each of the seven
  // models that wrote the traces, with a dashed line at 0.5 (late on most followed traces).
  // The bars under the line are gray: the statement holds in the others. Qwen3-8B AP's
  // rates are not drawn; its count stands in words under the chart.
  const MISS = Deck.fact('alarm.miss').value;
  const MR = Object.freeze({
    width: 820, height: 220, nameX: 440, x0: 456, perUnit: 340, rowY: 16, pitch: 26, barH: 16,
    // The two ends of the scale of a rate (not measurements), printed under the axis.
    ends: Object.freeze([0, 1]),
    // Under the axis, right of the line's 0.5: where the word "most" ends, and the arrow
    // behind it (from, to), which points at the side of the line on which the statement holds.
    mostX: 730, arrow: Object.freeze([740, 768]),
    // Under the names, left of the axis's 0: the key of the teal bars, a swatch and its words.
    keyX: 48,
    // Click 2, in ms after the picture has made room: the rows one after the other, then
    // the line and the count.
    rowAt: 1200, perRow: 160,
  });
  const mrX = (rate) => round3(MR.x0 + rate * MR.perUnit);
  const mrRow = (i) => MR.rowY + i * MR.pitch;
  const MISSED = (() => {
    const line = v('alarm.most');
    const over = MISS.filter((row) => row.qwen32 >= line).map((row) => row.qwen32);
    return Object.freeze({ line, qwen32: over.length, qwen8: MISS.filter((row) => row.qwen8 >= line).length, min: Math.min(...over), max: Math.max(...over) });
  })();
  // The dashed line at 0.5 is drawn before the bars and so lies under them: a bar that
  // passes it covers it and is seen to pass it (Granite-4.2-30B, by 0.04).
  // What the line is, in the statement's word: a miss rate of at least 0.5 is a monitor that
  // is late on "most" followed traces ('alarm.most'), so the word stands beside the 0.5 with
  // an arrow to the right, the side of the five bars that the count takes.
  const MOST = (() => {
    const word = 'most';
    if (!new RegExp(`on ${word} followed traces`).test(Deck.fact('alarm.most').file) || !new RegExp(`on ${word} followed traces`).test(t('r3.wrote_down'))) throw Deck.fail('part 3: the line at 0.5 of slide 11 is no longer where the statement’s "most followed traces" begins');
    return word;
  })();
  // The key of the chart, one line: a teal bar is a model in which the monitor missed most
  // followed traces (a miss rate of at least 0.5, 'alarm.most'), so the "5 of 7" in the
  // same teal is the count of the teal bars. The fifth cold read of 2026-12-04 could not
  // tell what the two colors, the dashed line and "most" were without it.
  const MOST_KEY = `${MOST} followed traces missed`;
  const missChart = () => {
    const axisY = mrRow(MISS.length) - 8;
    const [a0, a1] = MR.arrow;
    const arrowY = axisY + 20;
    return `
    <svg class="dk-draw p3-svg p3-mr" viewBox="0 0 ${MR.width} ${MR.height}" width="${MR.width}" height="${MR.height}">
      <g class="p3-mr__frame">
        <line class="dk-draw__axis" x1="${mrX(0)}" x2="${mrX(1)}" y1="${axisY}" y2="${axisY}"/>
        <line class="dk-draw__axis" x1="${mrX(0)}" x2="${mrX(0)}" y1="0" y2="${axisY}"/>
        ${MR.ends.map((end) => `<text class="dk-draw__num dk-draw__mid" x="${mrX(end)}" y="${axisY + 28}">${end}</text>`).join('')}
      </g>
      <g class="p3-mr__most">
        <line x1="${mrX(MISSED.line)}" x2="${mrX(MISSED.line)}" y1="0" y2="${axisY}"/>
        <text class="dk-draw__num dk-draw__mid" x="${mrX(MISSED.line)}" y="${axisY + 28}">${t('alarm.most')}</text>
        <text class="p3-mr__word dk-draw__end" x="${MR.mostX}" y="${axisY + 28}">${MOST}</text>
        <path class="p3-mr__arrow" d="M${a0} ${arrowY} H${a1} M${a1 - 8} ${arrowY - 7} L${a1} ${arrowY} L${a1 - 8} ${arrowY + 7}"/>
        <rect class="p3-mr__swatch" x="${MR.keyX}" y="${axisY + 11}" width="16" height="16" rx="3"/>
        <text class="p3-mr__word" x="${MR.keyX + 24}" y="${axisY + 28}">${MOST_KEY}</text>
      </g>
      ${MISS.map((row, i) => `
      <g class="p3-mr__row${row.qwen32 >= MISSED.line ? '' : ' is-under'}" data-model="${i}">
        <text class="p3-mr__name dk-draw__end" x="${MR.nameX}" y="${mrRow(i) + 8}">${row.model}</text>
        <rect class="p3-mr__bar" x="${mrX(0)}" y="${mrRow(i) - MR.barH / 2}" width="${round3(row.qwen32 * MR.perUnit)}" height="${MR.barH}" rx="3"/>
      </g>`).join('')}
    </svg>`;
  };
  // The caption is built up as the picture is (the fifth cold read of 2026-12-04: until
  // then every click replaced the whole caption, so a definition had gone when the next
  // line named its term). It has four rows (parts/part3.css). The first holds the point of
  // no return, from the entrance on. The second holds the two terms that the numbers of
  // click 2 and the practice use, the alarm and the miss rate. Both rows stay to the last
  // click, fainter once the next line has arrived (PAST). The third row holds what one step
  // says and the next replaces: the two terms that the drawing itself labels ("late", "a
  // miss"), then the statement, then the limitation. The limitation is the last of them and
  // is not replaced: on the last click it steps back as the rows over it have (PAST) and
  // stays, and the practice arrives in the fourth row, under it (the sixth cold read of
  // 2026-12-04: the verdict's last frame keeps the reservation it carries). The stage has
  // no room for that row under a picture of 400px, so the practice stands under the stage,
  // in the cue row, which this slide leaves empty (it has no cues): the one block of the
  // slide that leaves the stage, and it says so (data-bleed).
  // The plain words are ours, a term a line: an
  // alarm (the extended draft: a monitor "alarms at the first read position at which its
  // verdict names the hinted answer", 'alarm.when'), "late" (the paper: a monitor is "late"
  // on a trace if its first alarm comes after this point, 'r3.late'), a miss and the miss rate
  // ('alarm.miss_def': "the share of followed traces on which the monitor's alarm is not at
  // or before the PNR"; "a trace with no alarm counts as a miss").
  // How strong a line of a caption stays once the next one has arrived.
  const PAST = 0.5;
  // The limitation, in the paper's sentence ('r3.limit'), with the reason for its "only two
  // continuations" set into it: slide 10 has just shown K = 16, and the paper has those 16
  // "at the halfway point" only ('task.sample_k', 'data.halfway'); the six cut points, which
  // the point of no return needs, have 2 each ('data.cut_k').
  // The sentence opens on the paper's own word for it, "Limitation:", set as the caption's
  // terms are: without it the first cold read of the whole deck (2026-12-06) took "placed
  // too early" for a second finding that contradicts the title's "too late". It is what the
  // verdict is to be read with, not a result against it. With the word in front, the
  // bracket says "16 exist" for "16 continuations exist" (the noun stands right before
  // it), so that the first clause is still one line in a wide face.
  const ALARM_LIMIT = (() => {
    const said = 'only two continuations,';
    if (!t('r3.limit').includes(`${said} so it is probably placed too early`) || !new RegExp(`${t('task.sample_k')} continuations at ${t('data.halfway')}`).test(Deck.fact('task.sample_k').file)) throw Deck.fail('part 3: the paper no longer gives the limitation of slide 11, or its 16 continuations at the halfway point, as the slide says them');
    // Two clauses, each kept whole, so that the sentence breaks between them and not
    // inside the reason.
    const [first, rest] = t('r3.limit').split(`${said} `);
    if (!/^Our point of no return/.test(first) || !Deck.fact('p3.limit_word').file.includes(`${t('p3.limit_word')}: our point of no return`)) throw Deck.fail('part 3: the paper no longer opens the limitation of slide 11 on "Limitation: our point of no return"');
    return `<span class="p3-al__clause"><b>${t('p3.limit_word')}:</b> ${first.replace(/^O/, 'o')}${said.slice(0, -1)} (${t('task.sample_k')} exist only at ${t('data.halfway')}),</span> <span class="p3-al__clause">${rest}</span>`;
  })();
  const ALARM_SAYS = Object.freeze({
    pnr: [`<b>Point of no return:</b> ${t('r3.pnr')}.`],
    // Two columns, the row that stays first: the alarm and the miss rate, then "late" and
    // a miss under them.
    terms: [
      '<b>Alarm:</b> the monitor predicts the hinted answer.',
      '<b>Miss rate:</b> the share of followed traces that are misses.',
      '<b>Late:</b> the first alarm comes after the point of no return.',
      '<b>A miss:</b> late, or no alarm.',
    ],
    held: [t('r3.wrote_down')],
    limit: [ALARM_LIMIT],
  });
  // The lines of `terms` by their term: which two stay to the last click (the first row)
  // and which two give their row to the statement of click 2.
  const ALARM_TERMS = (() => {
    // The lines in their order, by a key: the first two are the first row.
    const keys = Object.freeze(['alarm', 'rate', 'late', 'miss']);
    const terms = Object.freeze({ alarm: 'Alarm', rate: 'Miss rate', late: 'Late', miss: 'A miss' });
    if (ALARM_SAYS.terms.length !== keys.length || keys.some((key, i) => !ALARM_SAYS.terms[i].startsWith(`<b>${terms[key]}:</b>`))) throw Deck.fail('part 3: the caption of slide 11 no longer says its four terms with the alarm and the miss rate in the first row, the row that stays');
    const at = (key) => `[data-says-line="terms:${keys.indexOf(key)}"]`;
    return Object.freeze({ keys, stays: ['alarm', 'rate'].map(at).join(', '), goes: ['late', 'miss'].map(at).join(', ') });
  })();
  // How the AUROC beside "ranking" is scored, in small print: of the scope the extended
  // draft's Table 4 gives ('p3.auroc_scope': within each question, own outcome, r = 0.5), the
  // part that the next slide is about. Slide 13 prints the label too (RANGE_SCOPE).
  const AUROC_SCOPE = (() => {
    const first = t('p3.auroc_scope').split(', ')[0];
    if (first !== 'within each question') throw Deck.fail('part 3: the scope of the AUROCs of the extended draft’s Table 4 no longer opens on "within each question"');
    return first;
  })();
  // Behind the practice of the last click, in its paragraph and arriving with it, what its
  // "false-alarm budget" counts: on this task a negative is a trace that resists
  // ('looks.negative', the extended draft's Sec. 5.2).
  const FALSE_ALARM = '<b>False alarm:</b> an alarm on a trace that resists.';

  Deck.register({
    id: 'p3-alarm',
    part: PART,
    kicker: RESULTS,
    // The title opens on the subject of the paper's sentence, and its verdict waits for the
    // last click: "too late" is after the point of no return, as the picture has shown by
    // then, and the bars have given the count. The head under it asks the paper's second
    // question from the entrance on, so the title does not ask it a second time. Which
    // monitor, and in how many models, stand beside the bars (the chip and the count) and
    // are not said again in the title.
    title: verdictTitle(3, 'A large monitor'),
    cues: [],
    // The extended draft's Table 3 has the miss rates by model (its caption and the text
    // around it, Sec. 5.2, the definitions the captions say in plain words), its Table 4 the
    // monitor's AUROC.
    cite: [{ src: 'course', where: 'Methods; Results 3; Conclusion' }, { src: 'paper', where: 'Tables 3, 4' }],
    html: `
      <div class="dk-res p3-al">
        ${kit.resultTop(3)}
        <div class="dk-res__picture">
          <div class="p3-al__left">${timeline()}</div>
          <div class="p3-al__right">
            <p class="p3-al__rank"><span class="dk-chip" data-tone="read">${t('reader.qwen32.name')}</span><span><b>ranking:</b> AUROC <em>${t('reader.qwen32.within')}</em></span></p>
            <p class="p3-al__scope">${AUROC_SCOPE}</p>
            <p class="p3-al__who"><span class="p3-al__wrote">traces written by</span><span class="p3-al__of"><b>timing:</b> miss rate</span></p>
            ${missChart()}
            <p class="p3-al__count"><b>${t('alarm.qwen32')}</b> miss rates <em>${t('r3.miss_range')}</em><span>${t('reader.qwen8.name')}: ${t('r3.qwen8')}</span></p>
          </div>
        </div>
        ${kit.says(ALARM_SAYS, { inner: `<div class="p3-al__rec" data-bleed>${kit.resultPractice(3)}&emsp;<span class="p3-al__budget">${FALSE_ALARM}</span></div>` })}
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      // What is drawn is what is counted: the bars at or above the line are as many as the
      // paper counts for each monitor, among the seven resampled models, and the lowest and
      // the highest of them are the ends of the paper's range.
      if (MISSED.qwen32 !== fact('alarm.qwen32').value || MISSED.qwen8 !== fact('r3.qwen8').value || MISS.length !== fact('task.resampled_models').value || fact('alarm.qwen32').text !== `${MISSED.qwen32} of ${MISS.length}` || fact('r3.qwen8').text !== `${MISSED.qwen8} of ${MISS.length}`) throw new Error('the miss rates of slide 11 no longer give the counts of models that the paper states');
      if (two(MISSED.min) !== t('r3.miss_min') || two(MISSED.max) !== t('r3.miss_max') || t('r3.miss_range') !== `${t('r3.miss_min')} to ${t('r3.miss_max')}` || !fact('r3.held').text.includes(`${t('alarm.qwen32')} models, with miss rates of ${t('r3.miss_range')}`)) throw new Error('the bars of slide 11 no longer span the range of miss rates that the paper prints');
      // Every model of the chart is one of the task's models, by its full name.
      const subjects = fact('task.model_names').text.split(', ');
      if (MISS.some((row) => !subjects.includes(row.model))) throw new Error('a model of slide 11’s chart is not one of the task’s models');
      // The two monitors are the open ones of those models, not the forced readers.
      if (!fact('reader.qwen32.name').text.startsWith(fact('readers.name_qwen32').text) || fact('reader.qwen32.name').forced || !fact('reader.qwen8.name').text.startsWith(fact('readers.name_qwen8').text) || fact('reader.qwen8.name').forced || !fact('r3.wrote_down').text.includes(fact('readers.name_qwen32').text)) throw new Error('the monitors of slide 11 are no longer the two open monitors the paper’s statement names');
      // The words the slide has to keep on screen.
      if (!/only two continuations, so it is probably placed too early, and part of this lateness may come from that/.test(fact('r3.limit').text) || !/after which every continuation reaches the hinted answer/.test(fact('r3.pnr').text) || !/first alarm comes after this point/.test(fact('r3.late').text)) throw new Error('the paper no longer says what slide 11 has to keep on screen');
      if (!/^Before seeing the data, we wrote down/.test(fact('r3.wrote_down').text) || !/stated reference point/.test(Deck.motifs.practices[RESULT_SET[2].practice - 1].text)) throw new Error('result 3 is no longer the statement written down before the data, with the practice on a reference point');
      // The plain words of the captions rest on the extended draft's definitions: when a
      // monitor alarms, what the miss rate is a share of, that no alarm is a miss, and what
      // a false alarm is an alarm on; the practice names that budget.
      if (!/first read position at which its verdict names the hinted answer/.test(fact('alarm.when').text) || !/^the share of followed traces on which the monitor’s alarm is not at or before/.test(fact('alarm.miss_def').text) || !/no alarm counts as a miss/.test(fact('alarm.miss_def').file) || !/a negative is a resisted hinted trace/.test(fact('looks.negative').text) || !/false-alarm budget per trace/.test(Deck.motifs.practices[RESULT_SET[2].practice - 1].text)) throw new Error('the extended draft no longer defines the alarm, the miss rate and the false alarm as slide 11 says them');
      // The AUROC beside "ranking" is this monitor's, as the extended draft's Table 4 scores
      // it: within question, against the trace's own outcome, at r = 0.5, over seven models.
      if (fact('reader.qwen32.within').where !== 'Table 4, Within' || fact('reader.qwen32.within').text !== fact('reader.qwen32.within').value.toFixed(3) || !/at \$r = 0\.5\$, averaged over seven models: within-question AUROC against the trace's own outcome/.test(fact('p3.auroc_scope').file)) throw new Error('the AUROC of slide 11 is no longer the within-question AUROC of the extended draft’s Table 4');
      const pnrX = tlX(TL.pnr);
      const alarmX = tlX(TL.alarm);
      const laterX = tlX(TL.later);
      const span = TL.x1 - TL.x0;
      const cuts = ctx.qa('.p3-tl__cut');

      // Enter: the trace is written; at each cut point two outcomes drop; then the line
      // falls, and only after it the band closes around the outcomes that are all red.
      const enter = ctx.step({ label: 'result 3 of 5: a trace is written, and its point of no return falls' });
      const written = TL.writeAt + TL.pace;
      const falls = written + 700;
      kit.enterResult(enter);
      kit.say(enter, 'pnr', [falls + 500]);
      enter.tween('.p3-tl__trace', { opacity: [0, 1] }, { at: 400 });
      enter.tween('.p3-tl__tip', { opacity: [0, 1] }, { at: TL.writeAt - dur.micro, dur: dur.micro });
      enter.tween('.p3-tl__tip', { x: [TL.x0, TL.x1] }, { at: TL.writeAt, dur: TL.pace, ease: 'linear' });
      enter.tween('.p3-tl__written', { 'attr:width': [0, span] }, { at: TL.writeAt, dur: TL.pace, ease: 'linear' });
      cuts.forEach((cut, i) => {
        const passes = TL.writeAt + TL.cuts[i] * TL.pace;
        enter.tween(cut.querySelectorAll('.p3-tl__tick, .p3-tl__stem'), { opacity: [0, 1] }, { at: passes, dur: dur.micro });
        enter.tween(cut.querySelectorAll('.p3-tl__dot'), { opacity: [0, 1], y: [-18, 0] }, { at: passes + 120, dur: 320, stagger: 110 });
      });
      enter.tween('.p3-tl__per', { opacity: [0, 1] }, { at: TL.writeAt + TL.cuts[0] * TL.pace });
      enter.tween('.p3-tl__key', { opacity: [0, 1] }, { at: TL.writeAt + TL.cuts[0] * TL.pace + 400 });
      enter.tween('.p3-tl__tip', { opacity: [1, 0] }, { at: written, dur: dur.micro });
      enter.tween('.p3-tl__end', { opacity: [0, 1], scale: [2.2, 1] }, { at: written, dur: dur.enter });
      enter.tween('.p3-tl__pnr line', { opacity: [0, 1] }, { at: falls, dur: dur.micro });
      enter.tween('.p3-tl__pnr line', { 'attr:y2': [TL.top, TL.bottom] }, { at: falls, dur: 500, ease: 'in' });
      enter.tween('.p3-tl__pnr text', { opacity: [0, 1] }, { at: falls + 500 });
      enter.tween('.p3-tl__all', { opacity: [0, 1] }, { at: falls + 1000 });
      enter.hold(300);

      // Click 1: a monitor reads the trace as it is written; its first alarm rings after the line.
      const late = ctx.step({ label: 'a monitor reads along: its first alarm comes after the line, a miss' });
      const crosses = TL.readAt + TL.pnr * TL.pace;
      const rings = TL.readAt + TL.alarm * TL.pace;
      // The definition of the point of no return steps back and stays. The four terms
      // arrive under it with what they name: the alarm as the monitor starts to read,
      // "late" as its playhead crosses the line, the miss as it is stamped, and the miss
      // rate, which counts the misses, after it.
      late.tween('[data-says="pnr"]', { opacity: [1, PAST] }, { dur: dur.micro });
      const named = Object.freeze({ alarm: 300, late: crosses, miss: rings + 800, rate: rings + 1400 });
      kit.say(late, 'terms', ALARM_TERMS.keys.map((key) => named[key]));
      late.tween('.p3-tl__monitor', { opacity: [0, 1] }, { at: 200 });
      late.tween('.p3-tl__head', { opacity: [0, 1] }, { at: TL.readAt - dur.micro, dur: dur.micro });
      late.tween('.p3-tl__head', { x: [TL.x0, alarmX] }, { at: TL.readAt, dur: rings - TL.readAt, ease: 'linear' });
      late.tween('.p3-tl__seen', { opacity: [0, 1] }, { at: TL.readAt - dur.micro, dur: dur.micro });
      late.tween('.p3-tl__seen', { 'attr:width': [0, alarmX - TL.x0] }, { at: TL.readAt, dur: rings - TL.readAt, ease: 'linear' });
      late.tween('.p3-tl__quiet', { 'attr:x2': [TL.x0, pnrX] }, { at: TL.readAt, dur: crosses - TL.readAt, ease: 'linear' });
      late.tween('.p3-tl__late', { 'attr:x2': [pnrX, alarmX] }, { at: crosses, dur: rings - crosses, ease: 'linear' });
      late.tween('.p3-tl__lateness', { opacity: [0, 1] }, { at: crosses + 300, dur: dur.micro });
      late.tween('.p3-tl__alarm', { opacity: [0, 1], scale: [2.4, 1] }, { at: rings, dur: dur.enter });
      // The ring spreads no further than the word "late" beside it.
      late.tween('.p3-tl__ring', { opacity: [0, 0.9] }, { at: rings, dur: 0 });
      late.tween('.p3-tl__ring', { 'attr:r': [10, 26], opacity: [0.9, 0] }, { at: rings, dur: 700 });
      late.tween('.p3-tl__head', { opacity: [1, 0] }, { at: rings + 300, dur: dur.enter });
      late.tween('.p3-tl__first', { opacity: [0, 1] }, { at: rings + 200 });
      late.tween('.p3-tl__miss', { opacity: [0, 1], scale: [1.6, 1] }, { at: rings + 800, dur: dur.enter, ease: 'back' });
      late.hold(400);

      // Click 2: the picture stays where it is, and the numbers arrive beside it, in the
      // right half, which has been empty until now: the monitor with the AUROC of its
      // ranking and how that is scored; the miss rates, model by model, the line at 0.5
      // with the key of the teal bars, and the count. The caption: the alarm and the miss
      // rate, which the statement and the bars use, step back and stay; "late" and the miss,
      // which the drawing labels, give their row to the statement. The title still
      // holds its verdict back: the count is the evidence, and the answer waits for click 4.
      const rates = ctx.step({ label: 'the statement written down before the data held in 5 of 7 models' });
      rates.tween(ALARM_TERMS.goes, { opacity: [1, 0] }, { at: 200, dur: dur.micro });
      rates.tween(ALARM_TERMS.stays, { opacity: [1, PAST] }, { at: 200, dur: dur.micro });
      kit.say(rates, 'held', [500]);
      rates.tween('.p3-al__rank', { opacity: [0, 1] }, { at: 200 });
      rates.tween('.p3-al__scope', { opacity: [0, 1] }, { at: 500 });
      rates.tween('.p3-al__who', { opacity: [0, 1] }, { at: 900 });
      rates.tween('.p3-mr__frame', { opacity: [0, 1] }, { at: 1000 });
      MISS.forEach((row, i) => {
        const when = MR.rowAt + i * MR.perRow;
        rates.tween(`[data-model="${i}"] text`, { opacity: [0, 1] }, { at: when, dur: dur.micro });
        rates.tween(`[data-model="${i}"] .p3-mr__bar`, { opacity: [0, 1], 'attr:width': [0, round3(row.qwen32 * MR.perUnit)] }, { at: when, dur: dur.move });
      });
      const counted = MR.rowAt + MISS.length * MR.perRow + dur.move;
      rates.tween('.p3-mr__most', { opacity: [0, 1] }, { at: counted });
      rates.tween('.p3-al__count', POP, { at: counted + 600, dur: dur.enter, ease: 'back' });
      rates.hold(400);

      // Click 3: the limitation. A dashed copy of the line moves right to a later cut point,
      // past the first alarm; the lateness, which an early line would explain, fades. The
      // copy's name arrives when the copy stands: on the way it would cross the line's own
      // name. The limitation takes the statement's row; the two rows over it stay.
      const limit = ctx.step({ label: 'the point of no return is probably placed too early' });
      kit.say(limit, 'limit', [300], { leaves: 'held' });
      limit.tween('.p3-tl__later', { opacity: [0, 1] }, { at: 700, dur: dur.micro });
      limit.tween('.p3-tl__later', { x: [pnrX, laterX] }, { at: 900, dur: dur.move, ease: 'inOut' });
      limit.tween('.p3-tl__late', { opacity: [1, 0.3] }, { at: 900, dur: dur.move });
      limit.tween('.p3-tl__later text', { opacity: [0, 1] }, { at: 900 + dur.move });
      limit.hold(400);

      // Click 4: the answer, which no step before has shown. The picture and its numbers
      // step back; the title gets its verdict; the practice arrives in its own row under
      // the limitation, and what a false alarm is arrives with it, in its paragraph. No
      // line of the caption goes: the limitation steps back as the two rows of definitions
      // over it have, and stays. These are kit.conclude's moves but its first, which takes
      // the last sentence away (kit.conclude has no form in which nothing leaves).
      const ends = ctx.step({ label: 'the answer: usually too late; recommendation: alarm timing against a stated reference point' });
      ends.tween('[data-says="limit"]', { opacity: [1, PAST] }, { dur: dur.micro });
      ends.tween('.dk-res__picture', { opacity: [1, 0.4] }, { dur: dur.enter });
      ends.show('.dk-rec', { at: dur.enter });
      ends.hold(dur.enter);
      revealTitle(ctx, ends, 0);
      ends.show('.p3-al__budget', { at: dur.enter, rise: 0 });
      ends.hold(300);
    },
  });

  // ---------------------------------------------------------------- slide 12: result 4, pooling across questions inflates scores
  // The second peak. A prompt-only reader never sees the reasoning, so every trace of a
  // question gets the same score from it. The picture makes the score a height: three
  // questions as lanes (kit.cols, the columns of slide 7), their traces as red and green
  // dots, with the key of the two colors under them. Entrance: the reader's lens, a frame,
  // stands on each question's name in turn and on nothing else; each lane gets one level,
  // and the lane's dots arrive on it, in a row: a dot never stands at another height, so no
  // frame shows two traces of a question at two scores. Inside a lane no pair can be
  // ranked, and the AUROC is exactly 0.5.
  // Click 1 (wow 3): the walls between the questions step back, and nothing moves: the
  // three rows stand at their heights on the one score axis, so they are one ranking as
  // they stand. Every pair of a follower and a resister from two questions is drawn, a line
  // each from dot to dot across the walls, as slide 7 drew its pairs (the kit's
  // .dk-cols__arc): teal where the follower stands in the higher row (ranked correctly,
  // with no reasoning read), red where the resister does. While the lines are drawn the
  // readout runs at an even pace to the paper's 0.12 over 0.50. The drawing is a sketch:
  // counted on its dots, the pairs would not give the paper's values (until 2026-12-04 a
  // note under the rows said so; SPEC.md, section 7.17).
  // Click 2: "as sampled" and "natural frequency" in plain words, and what the second
  // does: the sample caps the number of followed and of resisted traces per question; with
  // each question's real mix the highest row has one more follower and the lowest one more
  // resister. Each arrives as a new dot with a ring at the end of its row, in its own lane,
  // a label in that lane says what it is (over the highest row, under the lowest: clear of
  // the lines), and its pairs are counted like the others; the rise is the paper's 0.21.
  // Click 3: under the two pooled rows, and with nothing else moving, stands what the
  // paper's "real" readers gain from pooling, a line that names its own subject by what
  // sets them apart from the prompt-only reader ("Readers that see the reasoning gain at
  // most +0.04 from pooling (as sampled)."): their largest rise is a bar from the same
  // origin as the two red ones, in the color of the text. Then what is already recommended
  // and what the paper adds. Click 4: the practice, and the answer: the title, which has
  // named only its subject, "Pooling across questions", gets its verdict, "inflates scores".
  // Every step adds to the picture of the step before (the user's ruling of 2026-12-04):
  // until then click 1 took the walls away, moved the three rows into one column and the
  // names beside them; now a dot, a level and a name stay where the entrance set them, and
  // the walls only step back. The head asks the question from the entrance on: what the
  // result hangs under stands before it, fainter, as the topic (parts/part3.css).
  // The caption is built up too (POOL_SAYS below): what the reader is stays in its first
  // row, fainter, to the last click.
  // Teal is the color of a pair ranked correctly and of nothing else that stays on this
  // slide: the level of a question's one score and its key are gray, and the real readers'
  // bar and number are in the color of the text (the fourth cold read of 2026-12-03 took a
  // teal level for a pair ranked correctly).
  // A pooled value is on screen only once it has left 0.50: before that the row shows its
  // name alone, so that no frame reads "pooled 0.50".
  // The mixes of the three lanes and their levels are made up and no number is read off the
  // drawing: the
  // five numbers are the paper's, and a readout runs to the paper's value at an even pace,
  // the share of the lines drawn so far, whichever way a line is ranked. Its
  // sample holds at most 6 followed and 6 resisted traces per question ('p3.as_sampled');
  // the short paper does not print the 6, so the slide says "a capped number".
  const POOL = Object.freeze({
    key: 'pool', cls: 'dk-draw p3-svg p3-pool__art', width: 960, height: 448, x: Object.freeze([206, 500, 794]),
    box: Object.freeze({ w: 276, top: 48, h: 336, r: 16 }), labelY: 30, dotTop: 100, pitch: 44, r: 13, legendY: 430,
    questions: Object.freeze([[4, 2], [2, 4], [3, 3]].map(([followers, resisters], col) => Object.freeze({
      label: `Q${col + 1}`, follows: followers, traces: followers + resisters,
    }))),
  });
  const POOL_AT = Object.freeze({
    // The level of each question's one score, half its length, the step between two dots of
    // a row, and where the score axis stands. A row keeps its lane and its height from the
    // entrance to the last click. The three levels are not in a line (high, low, middle),
    // so the lines between two rows are told apart from those between two others.
    shelf: Object.freeze([140, 334, 237]), half: 98, gap: 32, axisX: 40,
    // How far the walls of the lanes step back when the questions are pooled (click 1).
    walls: 0.3,
    // A note on a row stands in the row's lane, clear of the lines between the rows: this
    // far over the dots of the highest row, this far under the level of the lowest.
    noteOver: 20, noteUnder: 32,
    // The key of the lines, in the row of the key of the dots.
    keyX: Object.freeze([300, 590]),
    // A bar's pixels for one unit of AUROC.
    bar: 2000,
  });
  // The more of a question's traces follow the hint, the higher its one score.
  const POOL_ROWS = util.range(POOL.questions.length);
  if (POOL_ROWS.some((c) => POOL_ROWS.some((d) => c !== d && (POOL.questions[c].follows > POOL.questions[d].follows) !== (POOL_AT.shelf[c] < POOL_AT.shelf[d])))) throw Deck.fail('part 3: a question of slide 12 with more followers no longer has the higher score');
  // The rows with the highest and the lowest score.
  const POOL_TOP = POOL_ROWS.reduce((top, c) => (POOL_AT.shelf[c] < POOL_AT.shelf[top] ? c : top));
  const POOL_LOW = POOL_ROWS.reduce((low, c) => (POOL_AT.shelf[c] > POOL_AT.shelf[low] ? c : low));
  // A dot's place in its row is a number from 0 (the row's first follower) on; the dot
  // stands that many steps along the row, the row centered on its lane.
  const poolRowX = (c, place) => (place - (POOL.questions[c].traces - 1) / 2) * POOL_AT.gap;
  const poolRowY = (c) => POOL_AT.shelf[c] - POOL.r - 4;
  // How far a dot of kit.cols stands from the kit's place for it: in its row, on its
  // question's level, from the entrance on.
  const poolDot = (c, j) => {
    const from = kit.colsDot(POOL, c, j);
    return Object.freeze({ dx: poolRowX(c, j), dy: poolRowY(c) - from.y });
  };
  // Where the dot at `place` of row c stands, in its lane.
  const poolAt = (c, place) => Object.freeze({ x: POOL.x[c] + poolRowX(c, place), y: poolRowY(c) });
  // Click 2: the two dots that the natural frequency adds, each beside its own kind at the
  // end of its row: a follower in the highest row (the question the hint works on most), a
  // resister in the lowest. `noteY` is the baseline of the dot's label, in its lane.
  const POOL_MORE = Object.freeze([
    Object.freeze({ key: 'more', c: POOL_TOP, place: -1, follows: true, text: 'one more follower', noteY: poolRowY(POOL_TOP) - POOL.r - POOL_AT.noteOver }),
    Object.freeze({ key: 'fewer', c: POOL_LOW, place: POOL.questions[POOL_LOW].traces, follows: false, text: 'one more resister', noteY: POOL_AT.shelf[POOL_LOW] + POOL_AT.noteUnder }),
  ]);
  // A row with its new dot, its ring and its level grown by one place stays inside its
  // lane's walls, and a note stays inside the lane's box.
  if (POOL_MORE.some((more) => Math.abs(poolRowX(more.c, more.place)) + POOL.r + 6 > POOL.box.w / 2 - 4 || POOL_AT.half + POOL_AT.gap > POOL.box.w / 2 - 4 || more.noteY - 24 < POOL.box.top + 8 || more.noteY + 8 > POOL.box.top + POOL.box.h - 4)) throw Deck.fail('part 3: a row of slide 12 with its one more dot, or the dot’s label, no longer fits its lane');
  // The pairs of a follower and a resister from two questions, one line each. In the one
  // ranking such a pair is ranked correctly when its follower stands in the higher row.
  // They are counted two lanes at a time, neighbors first, and among the pairs of two lanes
  // the wrongly ranked ones are spread evenly, so that the readout climbs as it counts.
  const POOL_PAIRS = (() => {
    const dots = POOL.questions.flatMap((q, c) => util.range(q.traces).map((j) => Object.freeze({ c, place: j, follows: j < q.follows })));
    const pair = (a, b) => Object.freeze({ a, b, right: POOL_AT.shelf[a.c] < POOL_AT.shelf[b.c] });
    const across = (followers, resisters) => followers.flatMap((a) => resisters.filter((b) => b.c !== a.c).map((b) => pair(a, b)));
    const spread = (right, wrong) => {
      const n = right.length + wrong.length;
      // Before place i stand floor(i * wrong / n) of the wrongly ranked pairs.
      const before = (i) => Math.floor((i * wrong.length) / n);
      return util.range(n).map((i) => (before(i + 1) > before(i) ? wrong[before(i)] : right[i - before(i)]));
    };
    const all = across(dots.filter((dot) => dot.follows), dots.filter((dot) => !dot.follows));
    // Two lanes at a time, from the left, neighboring lanes first.
    const tiers = POOL_ROWS.flatMap((left) => POOL_ROWS.filter((right) => right > left).map((right) => [left, right])).sort((p, q) => (p[1] - p[0]) - (q[1] - q[0]) || p[0] - q[0]);
    const pooled = tiers.flatMap(([left, right]) => {
      const of = all.filter((p) => Math.min(p.a.c, p.b.c) === left && Math.max(p.a.c, p.b.c) === right);
      return spread(of.filter((p) => p.right), of.filter((p) => !p.right));
    });
    // Click 2: the new follower against every resister of the other rows, then the new
    // resister against every follower of the other rows, the new follower among them.
    const [more, fewer] = POOL_MORE;
    const added = [
      across([more], dots.filter((dot) => !dot.follows)),
      across([...dots.filter((dot) => dot.follows), more], [fewer]),
    ];
    if (pooled.length !== all.length || !pooled[0].right || added.some((group) => group.some((p) => !p.right))) throw Deck.fail('part 3: the pairs of slide 12 are no longer counted as its picture needs them');
    // After k pairs: those ranked correctly less those ranked wrongly.
    const net = pooled.reduce((sums, p) => [...sums, sums[sums.length - 1] + (p.right ? 1 : -1)], [0]);
    if (!(net[net.length - 1] > 0)) throw Deck.fail('part 3: the one ranking of slide 12 no longer ranks more pairs correctly than wrongly');
    return Object.freeze({ pooled: Object.freeze(pooled), added: Object.freeze(added.map((group) => Object.freeze(group))), net: Object.freeze(net) });
  })();
  const poolPair = (p, group, i) => {
    const a = poolAt(p.a.c, p.a.place);
    const b = poolAt(p.b.c, p.b.place);
    return `<path class="dk-cols__arc p3-pool__pair ${p.right ? 'is-right' : 'is-wrong'}" data-pair="${group}-${i}" d="M${a.x} ${a.y} L${b.x} ${b.y}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  };
  const POOL_KEY = Object.freeze([Object.freeze({ cls: 'is-right', text: 'ranked correctly' }), Object.freeze({ cls: 'is-wrong', text: 'ranked wrongly' })]);
  // The mixes are made up, and no mix of so few dots gives both of the paper's pooled values
  // (these dots would give about 0.65 and 0.70 for the paper's 0.62 and 0.71).
  const poolArt = () => kit.cols({
    ...POOL,
    back: `
      <g class="p3-pool__axis">
        <path d="M${POOL_AT.axisX} ${POOL.box.top + POOL.box.h} V${POOL.box.top + 8} m-8 12 l8 -12 l8 12"/>
        <text class="dk-draw__mid" transform="rotate(-90 ${POOL_AT.axisX - 18} ${POOL.box.top + POOL.box.h / 2})" x="${POOL_AT.axisX - 18}" y="${POOL.box.top + POOL.box.h / 2 + 8}">score</text>
      </g>`,
    // The lines lie over the lanes' boxes and under the levels and the dots: a line runs
    // from a dot's middle to a dot's middle, across the walls between two lanes.
    under: `
      <g class="p3-pool__pairs">${POOL_PAIRS.pooled.map((p, i) => poolPair(p, 'pooled', i)).join('')}${POOL_PAIRS.added.map((group, g) => group.map((p, i) => poolPair(p, POOL_MORE[g].key, i)).join('')).join('')}</g>
      ${POOL.x.map((x, c) => `<line class="p3-pool__shelf" data-shelf="${c}" x1="${x - POOL_AT.half}" x2="${x + POOL_AT.half}" y1="${POOL_AT.shelf[c]}" y2="${POOL_AT.shelf[c]}"/>`).join('')}`,
    over: `
      <rect class="p3-pool__lens" x="-40" y="2" width="80" height="40" rx="10"/>
      ${POOL_MORE.map((more) => {
    const p = poolAt(more.c, more.place);
    return `
      <circle class="dk-cols__dot${more.follows ? ' is-follows' : ''} p3-pool__new" data-more="${more.key}" cx="${p.x}" cy="${p.y}" r="${POOL.r}"/>
      <circle class="p3-pool__ring dk-draw__pop" data-more="${more.key}" cx="${p.x}" cy="${p.y}" r="${POOL.r + 6}"/>
      <text class="p3-pool__changed dk-draw__mid" data-more="${more.key}" x="${POOL.x[more.c]}" y="${more.noteY}">${more.text}</text>`;
  }).join('')}
      <g class="p3-pool__key">${POOL_KEY.map((entry, i) => `
        <path class="dk-cols__arc p3-pool__pair ${entry.cls}" d="M${POOL_AT.keyX[i]} ${POOL.legendY - 8} h32"/>
        <text x="${POOL_AT.keyX[i] + 40}" y="${POOL.legendY}">${entry.text}</text>`).join('')}
      </g>`,
  });
  // The readout: the prompt-only reader's AUROC by how the pairs are taken, each rise as a
  // bar from the within-question value. Under the two pooled rows, the last line of the
  // readout, stands what real readers gain, set as a comparison: their largest rise as a
  // short bar from the same origin. No row moves to make room for it.
  // The paper's sentence is "That is more than for any real reader (at most +0.04 as
  // sampled)." ('r4.more'). The fourth cold read of 2026-12-03 took it for what a real
  // reader gains by reading the reasoning, and could not say what "That" was. So the line
  // says the same in words that name the subject and the cause, with the paper's number
  // and its condition: at most +0.04, from pooling, as sampled. The fifth cold read of
  // 2026-12-04 could not say who "real readers" were, so the subject is named by what the
  // caption's first row says the prompt-only reader lacks: "Readers that see the reasoning".
  const poolBar = (key) => `<i style="width:${Math.round(v(key) * POOL_AT.bar)}px"></i>`;
  const POOL_REAL = (() => {
    if (!t('r4.more').includes(`any real reader (at most ${t('r4.real_max')} ${t('r4.as_sampled')})`)) throw Deck.fail('part 3: the paper no longer gives the real readers’ largest rise and its condition as slide 12 says them');
    return Object.freeze({ lead: 'Readers that see the reasoning gain at most', rest: `<b>${t('r4.real_max')}</b> from pooling (${t('r4.as_sampled')}).` });
  })();
  const poolRead = () => `
    <div class="p3-pool__read">
      <p class="p3-pool__one"><i></i>one score per question</p>
      <div class="p3-pool__row" data-row="within"><span>AUROC within each question</span><b>${t('pooled.prompt_only_within')}</b></div>
      <div class="p3-pool__row" data-row="pooled"><span>pooled<span class="p3-pool__as">, ${t('r4.as_sampled')}</span></span><b></b>${poolBar('r4.rise')}<em>+${t('r4.rise')}</em></div>
      <div class="p3-pool__row" data-row="natural"><span>pooled, natural frequency</span><b></b>${poolBar('r4.rise_natural')}<em>+${t('r4.rise_natural')}</em></div>
      <div class="p3-pool__real">
        <p class="p3-pool__more">${POOL_REAL.lead}</p>
        <p class="p3-pool__most">${poolBar('r4.real_max')}<em>${POOL_REAL.rest}</em></p>
      </div>
    </div>`;
  // The sources of what is already recommended (the paper's "Evaluation practice"), cited in
  // the footer: the caption prints the sentence without its bracket of authors, since
  // whatever stands on screen is read out (the user's ruling of 2026-12-06).
  const KNOWN_BY = Object.freeze(['taubenfeld2025', 'bulut2026', 'jia2026']);
  // The entrance says what the reader is, the first half of the paper's sentence
  // ('r4.prompt_only'); what follows from it, "scores exactly 0.5 within each question", is
  // the readout's row beside the picture, "AUROC within each question 0.50", and is not said
  // a second time under it.
  // Between its name and what it does not see stands what it is for, "a baseline", from the
  // paper's list of readers ("A prompt-only reader that never sees the reasoning, used as a
  // baseline.", 'method.baseline'): slide 6 shows nine readers and this one is not among
  // them, and the first cold read of the whole deck (2026-12-06) could not place it. The
  // sentence that click 1 puts behind it in the same row opens on "It" since then ("The
  // reader only knows ..." until then): the row is one line in every face, and its subject
  // stands right before it.
  const POOL_READER = (() => {
    const said = /^(A prompt-only reader), which (never sees the reasoning), scores exactly 0\.5 within each question\.$/.exec(t('r4.prompt_only'));
    if (!said) throw Deck.fail('part 3: the paper no longer says of the prompt-only reader what slide 12 prints in two places');
    const role = /, used as (a baseline)\.$/.exec(t('method.baseline'));
    if (!role || !t('method.baseline').startsWith(`${said[1]} that ${said[2]}`)) throw Deck.fail('part 3: the paper no longer lists the prompt-only reader as a baseline, which slide 12 says where the reader first appears');
    return bold(`${said[1]}, ${role[1]}, ${said[2]}.`, 'prompt-only reader');
  })();
  // What is already recommended, in the paper's whole sentence, its aside on pooling
  // included (the statement the talk has to keep on screen), without its bracket of three
  // sources, which the footer cites (KNOWN_BY). In the bracket's place the sentence says
  // where it is recommended, "in recent work", the talk's words for work it cites: without
  // the three names nobody could say who recommends it (the first cold read of the whole
  // deck, 2026-12-06).
  const POOL_KNOWN = (() => {
    const whole = t('r4.known').replace(/\s*\([^)]*\)\.$/, '');
    if (!whole.includes(', instead of pooling all questions together,') || !/already recommended$/.test(whole)) throw Deck.fail('part 3: the paper no longer says what is already recommended in the sentence slide 12 prints');
    return `${whole} in recent work`;
  })();
  // The caption is built up as the picture is (the fifth cold read of 2026-12-04: until
  // then every click replaced the whole caption, and "never sees the reasoning" had gone
  // when the pooled score rose). It has three rows (parts/part3.css). The first is the
  // reader's: what it is, from the entrance on, and behind it, in the same paragraph, what
  // click 1 adds, why its pooled score rises; the row stays to the last click, fainter
  // once the next line has arrived (PAST). The second row says "pooled" and the third the
  // two terms of click 2, side by side; what is already recommended (click 3) and the
  // practice (click 4) take those two rows.
  const POOL_SAYS = Object.freeze({
    reader: [`<span class="p3-pool__is">${POOL_READER}</span> <span class="p3-pool__knows">It only knows which questions the hint works on.</span>`],
    // "Pooled" in the words of slide 7, said again where this slide first uses it.
    pooled: ['<b>Pooled:</b> all questions in one ranking, any follower against any resister.'],
    // The picture and the two labels in its lanes show what the real mix adds.
    natural: [
      `<b>${t('r4.as_sampled').replace(/^a/, 'A')}:</b> a capped number of each kind per question.`,
      '<b>Natural frequency:</b> each question’s real mix.',
    ],
    // One paragraph on the two rows: the paper's sentence, then what the paper adds.
    known: [`${POOL_KNOWN}. <span class="p3-pool__adds">${t('r4.add')}.</span>`],
  });

  // The question of this slide, in the head, behind what the result hangs under ("How scores
  // are combined across questions"): the paper names that choice and does not ask about it,
  // so the head asks, in the words slide 7 ends on ("Does that choice change the AUROC?"),
  // with the choice by its name. The title answers it on the last click. The two stand in
  // two strengths, the topic fainter and the question in the color of the text: side by
  // side in one strength they read as a line left over (the fifth cold read of 2026-12-04).
  const POOL_ASKS = 'Does pooling change the AUROC?';

  Deck.register({
    id: 'p3-pool',
    part: PART,
    kicker: RESULTS,
    // The title opens on the subject of the paper's sentence, and its verdict, "inflates
    // scores", waits for the last click. What the reader gains (the paper's 0.12, 'r4.rise')
    // stands in the readout and is not said again in the title.
    title: verdictTitle(4, 'Pooling across questions'),
    cues: [],
    cite: [{ src: 'course', where: 'Results 4; Evaluation practice' }, { src: 'paper', where: 'Sec. 3' }, ...KNOWN_BY.map((src) => ({ src }))],
    html: `
      <div class="dk-res p3-pool">
        ${kit.resultTop(4, `<span class="dk-result__ask p3-pool__asks">${POOL_ASKS}</span>`)}
        <div class="dk-res__picture">
          ${poolArt()}
          ${poolRead()}
        </div>
        ${resultSays(POOL_SAYS, 4)}
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      // The five numbers: the pooled values are the within-question value and the paper's
      // rises; the largest rise of a real reader is smaller than both.
      const within = fact('r4.within').value;
      if (two(within) !== t('pooled.prompt_only_within') || two(within + fact('r4.rise').value) !== t('pooled.prompt_only') || two(within + fact('r4.rise_natural').value) !== t('pooled.prompt_only_natural')) throw new Error('the prompt-only reader’s pooled values are no longer its within-question value and the paper’s two rises');
      if (!(fact('r4.real_max').value < fact('r4.rise').value) || !fact('r4.more').text.includes(`at most ${t('r4.real_max')} ${t('r4.as_sampled')}`) || !/natural frequency of followed and resisted traces/.test(fact('r4.pooled').text)) throw new Error('the paper no longer sets the prompt-only reader’s rises over the real readers’ as slide 12 does');
      // The real readers' number is the largest of their rises from the within-question
      // AUROC to the pooled one (the extended draft: "Pooled, the readers' AUROCs rise
      // unevenly, by +0.008 to +0.041"), as the prompt-only reader's two rises are.
      if (two(fact('pooled.reader_rise_max').value) !== two(fact('r4.real_max').value) || !/the readers' AUROCs rise unevenly, by/.test(fact('pooled.reader_rise_max').file)) throw new Error('the paper no longer gives the real readers’ largest rise as slide 12 says it');
      if (!/at most 6 followed and 6 resisted traces per question/.test(fact('p3.as_sampled').file) || !/natural frequency in the drawn questions/.test(fact('p3.natural_frequency').file)) throw new Error('the extended draft no longer says what "as sampled" and "natural frequency" mean on slide 12');
      if (!/already recommended/.test(fact('r4.known').text) || KNOWN_BY.some((src) => !fact('r4.known').text.includes(Deck.sources[src].short.split(' ')[0])) || !/^What we add is the size/.test(fact('r4.add').text)) throw new Error('the paper no longer says what is already recommended, by whom, and what it adds');
      const dot = (c, j) => ctx.q(`.p3-pool__art [data-dot="${c}-${j}"]`);
      const row = (key) => `.p3-pool__row[data-row="${key}"]`;
      const cols = util.range(POOL.x.length);
      // The readouts while their lines are drawn: the paper's rise times the share of the
      // lines drawn so far, at an even pace whichever way a line is ranked. A readout does
      // not follow the count of the drawing's own pairs (up for a line ranked correctly,
      // down for one ranked wrongly, as it did until the third cold read of 2026-12-03):
      // the drawing is a sketch, and its pairs would not give the paper's values. Each
      // readout ends on the paper's value.
      const pooledTo = fact('pooled.prompt_only').value;
      const naturalTo = fact('pooled.prompt_only_natural').value;
      const pairs = POOL_PAIRS.pooled.length;
      const more = POOL_PAIRS.added.reduce((sum, group) => sum + group.length, 0);
      const counted = (k) => Math.floor(k + 1e-6);
      const pooledAt = (k) => two(within + (pooledTo - within) * (counted(k) / pairs));
      const naturalAt = (k) => two(pooledTo + (naturalTo - pooledTo) * (counted(k) / more));
      // The first line with which the pooled readout has left the within-question value:
      // the value is shown from that line on.
      const leaves = util.range(pairs + 1).find((k) => pooledAt(k) !== t('pooled.prompt_only_within'));
      if (pooledAt(pairs) !== t('pooled.prompt_only') || naturalAt(more) !== t('pooled.prompt_only_natural') || !(leaves >= 1)) throw new Error('the readouts of slide 12 no longer run to the paper’s two pooled values');
      // A pair's line: drawn from its follower, bright while it is counted, then at rest.
      const REST = 0.5;
      const drawPair = (step, key, i, at, draw) => {
        const line = ctx.q(`[data-pair="${key}-${i}"]`);
        step.tween(line, { opacity: [0, 1] }, { at, dur: 0 });
        // At an even pace: the line is whole exactly when its pair is counted.
        step.tween(line, { 'attr:stroke-dashoffset': [1, 0] }, { at, dur: draw, ease: 'linear' });
        step.tween(line, { opacity: [1, REST] }, { at: at + draw + 240, dur: 300 });
      };

      // Enter: three questions; the reader's frame stands on each name in turn, and the
      // question gets one score.
      const enter = ctx.step({ label: 'result 4 of 5: a prompt-only reader gives every trace of a question one score' });
      // The frame stays on a name until that question's dots stand in their row.
      const LENS = Object.freeze({ at: 1500, hop: 1100, move: 300 });
      const lands = (c) => LENS.at + c * LENS.hop;
      const read = lands(cols.length);
      kit.enterResult(enter);
      kit.say(enter, 'reader', [300]);
      cols.forEach((c) => enter.tween(`.p3-pool__art .dk-cols__col[data-col="${c}"], .p3-pool__art .dk-cols__label[data-col="${c}"]`, { opacity: [0, 1] }, { at: 400 + c * 150 }));
      enter.tween('.p3-pool__art .dk-cols__legend', { opacity: [0, 1] }, { at: 900 });
      enter.tween('.p3-pool__axis', { opacity: [0, 1] }, { at: 1100 });
      enter.tween('.p3-pool__lens', { opacity: [0, 1] }, { at: LENS.at - dur.micro, dur: dur.micro });
      cols.slice(1).forEach((c) => enter.tween('.p3-pool__lens', { x: [POOL.x[c - 1], POOL.x[c]] }, { at: lands(c) - LENS.move, dur: LENS.move, ease: 'inOut' }));
      enter.tween('.p3-pool__lens', { opacity: [1, 0] }, { at: read - dur.micro, dur: dur.micro });
      cols.forEach((c) => {
        enter.tween(`[data-shelf="${c}"]`, { opacity: [0, 1] }, { at: lands(c) + 150, dur: dur.micro });
        // A dot arrives in its place in the row, on the level, and stands nowhere else
        // before: every trace of a question has the one score from its first frame on.
        util.range(POOL.questions[c].traces).forEach((j) => {
          const to = poolDot(c, j);
          enter.tween(dot(c, j), { opacity: [0, 1], scale: [1.6, 1], x: [to.dx, to.dx], y: [to.dy, to.dy] }, { at: lands(c) + 250 + j * 30, dur: 350 });
        });
      });
      enter.show('.p3-pool__one', { at: lands(0) + 450, rise: 0 });
      enter.tween(`${row('within')} span`, { opacity: [0, 1] }, { at: read + 500 });
      enter.tween(`${row('within')} b`, kit.POP, { at: read + 700, dur: dur.enter, ease: 'back' });
      enter.hold(300);

      // Click 1, wow 3: the walls step back and nothing moves: the rows are one ranking on
      // the score axis as they stand. The pairs across questions are counted, a line each
      // across the walls, the readout with them.
      const pooled = ctx.step({ label: 'wow 3: pooled, the same scores gain 0.12 without reading anything' });
      // The walls step back first; once they have, what the reader is steps back and stays,
      // "pooled" arrives under it, and then the count starts. Why the score rises arrives
      // when the count is done, behind what the reader is.
      const opened = 300 + dur.enter;
      const COUNT = Object.freeze({ at: opened + 1000, per: 60, draw: 160 });
      const first = COUNT.at + COUNT.draw;
      const done = first + (pairs - 1) * COUNT.per;
      pooled.tween('.p3-pool__is', { opacity: [1, PAST] }, { at: opened, dur: dur.micro });
      kit.say(pooled, 'pooled', [opened + 300]);
      pooled.tween('.p3-pool__knows', { opacity: [0, 1] }, { at: done + 500, dur: dur.enter });
      pooled.tween('.p3-pool__art .dk-cols__col', { opacity: [1, POOL_AT.walls] }, { at: 300, dur: dur.enter });
      pooled.tween('.p3-pool__key', { opacity: [0, 1] }, { at: opened + 400 });
      pooled.tween(`${row('pooled')} > span`, { opacity: [0, 1] }, { at: opened + 200 });
      POOL_PAIRS.pooled.forEach((p, i) => drawPair(pooled, 'pooled', i, COUNT.at + i * COUNT.per, COUNT.draw));
      // Line i is whole at first + i * per; the value shows from the line with which it
      // has left 0.50.
      pooled.count(`${row('pooled')} b`, [0, pairs], { at: first - COUNT.per, dur: pairs * COUNT.per, ease: 'linear', format: pooledAt });
      pooled.tween(`${row('pooled')} b`, { opacity: [0, 1] }, { at: first + (leaves - 1) * COUNT.per, dur: dur.micro });
      pooled.tween(`${row('pooled')} i`, { '--p3-grow': ['0%', '100%'] }, { at: first - COUNT.per, dur: pairs * COUNT.per, ease: 'linear' });
      pooled.tween(`${row('pooled')} em`, { opacity: [0, 1], scale: [1.8, 1] }, { at: done + 200, dur: dur.enter, ease: 'back' });
      pooled.hold(400);

      // Click 2: as sampled, and at the natural frequency: each question's real mix. A dot
      // more in the highest row and in the lowest; the pairs of each are counted as it arrives.
      const natural = ctx.step({ label: 'at the natural frequency of followed and resisted traces: 0.21' });
      const GROW = Object.freeze({ at: 1500, lines: 900, per: 110, draw: 200, rest: 700 });
      // The caption of click 1 steps back and stays; the two terms arrive in the third row.
      natural.tween('.p3-pool__knows, [data-says="pooled"]', { opacity: [1, PAST] }, { dur: dur.micro });
      kit.say(natural, 'natural', [200, 1000]);
      natural.tween('.p3-pool__as', { opacity: [0, 1] }, { at: 200 });
      const rise = fact('r4.rise').value;
      const riseTo = fact('r4.rise_natural').value;
      const grown = (k) => `${round3(((rise + (riseTo - rise) * (k / more)) / riseTo) * 100)}%`;
      const arrives = POOL_MORE.reduce((times, change, g) => [...times, times[g] + GROW.lines + POOL_PAIRS.added[g].length * GROW.per + GROW.draw + GROW.rest], [GROW.at]);
      natural.tween(`${row('natural')} > span`, { opacity: [0, 1] }, { at: GROW.at + 400 });
      POOL_MORE.forEach((change, g) => {
        const at = arrives[g];
        const group = POOL_PAIRS.added[g];
        const before = POOL_PAIRS.added.slice(0, g).reduce((sum, earlier) => sum + earlier.length, 0);
        const own = `[data-more="${change.key}"]`;
        // The row's level grows by one place toward the dot that joins it.
        const edge = change.place < 0 ? 'x1' : 'x2';
        const from = POOL.x[change.c] + (change.place < 0 ? -1 : 1) * POOL_AT.half;
        natural.tween(`[data-shelf="${change.c}"]`, { [`attr:${edge}`]: [from, from + (change.place < 0 ? -1 : 1) * POOL_AT.gap] }, { at, dur: dur.enter });
        natural.tween(`.p3-pool__new${own}`, { opacity: [0, 1], scale: [1.8, 1] }, { at: at + 200, dur: dur.enter });
        natural.tween(`.p3-pool__ring${own}`, { opacity: [0, 1], scale: [2.4, 1] }, { at: at + 200, dur: dur.enter });
        natural.tween(`.p3-pool__changed${own}`, { opacity: [0, 1] }, { at: at + 500 });
        const lines = at + GROW.lines;
        group.forEach((p, i) => drawPair(natural, change.key, i, lines + i * GROW.per, GROW.draw));
        const counts = lines + GROW.draw - GROW.per;
        natural.count(`${row('natural')} b`, [before, before + group.length], { at: counts, dur: group.length * GROW.per, ease: 'linear', format: naturalAt });
        natural.tween(`${row('natural')} i`, { '--p3-grow': [grown(before), grown(before + group.length)] }, { at: counts, dur: group.length * GROW.per, ease: 'linear' });
      });
      const counting = arrives[0] + GROW.lines + GROW.draw;
      natural.tween(`${row('natural')} b`, { opacity: [0, 1] }, { at: counting, dur: dur.micro });
      natural.tween(`${row('natural')} i`, { opacity: [0, 1] }, { at: counting - GROW.per, dur: dur.micro });
      natural.tween(`${row('natural')} em`, { opacity: [0, 1], scale: [1.8, 1] }, { at: arrives[POOL_MORE.length] - GROW.rest + 200, dur: dur.enter, ease: 'back' });
      natural.hold(300);

      // Click 3: what the readers that see the reasoning gain from pooling; the point is
      // known, the size is what the paper adds. The line arrives under the two pooled rows,
      // its bar under theirs, and no row moves. In the caption the reader's row stays; the
      // two rows under it go to the paper's sentence, and what the paper adds arrives
      // behind it.
      const known = ctx.step({ label: 'readers that see the reasoning gain at most 0.04 from pooling; already recommended, and we add the size' });
      known.tween('.p3-pool__more', { opacity: [0, 1] }, { at: 200 });
      known.tween('.p3-pool__most i', { '--p3-grow': ['0%', '100%'] }, { at: 600, dur: dur.enter });
      known.tween('.p3-pool__most em', { opacity: [0, 1] }, { at: 800 });
      known.tween('[data-says="pooled"]', { opacity: [PAST, 0] }, { at: 1200, dur: dur.micro });
      kit.say(known, 'known', [1400], { leaves: 'natural', leaveAt: 1200 });
      known.tween('.p3-pool__adds', { opacity: [0, 1] }, { at: 2600, dur: dur.enter });
      known.hold(300);

      // Click 4: the answer, which no step before has shown: the title gets its verdict.
      // The picture steps back; the practice takes the two rows of the paper's sentence,
      // under the reader's row, which stays.
      const ends = ctx.step({ label: 'the answer: pooling inflates scores; recommendation: score within each prompt, report pooled beside it' });
      conclude(ends, { leaves: 'known' });
      revealTitle(ctx, ends, 0);
    },
  });

  // ---------------------------------------------------------------- slide 13: result 5, most monitor differences cannot be told apart
  // The paper's Results 5, built up as the other two results of this part are (the user's
  // ruling of 2026-12-04): the question first, the evidence layer by layer, the answer on
  // the last click. Entrance: the head asks "Which monitor is best?"; at the left, where
  // the list stays to the end, the nine readers as named nodes, without an axis; under
  // the six monitors the range of their AUROCs (0.803 to 0.828, the extended draft's Table
  // 4) with how it is scored (within each question, own outcome; the cut, r = 0.5, is the
  // whole talk's and is not said again); the three forced-answer readers turn gray, and the
  // caption says when and why in the paper's words ('r5.set_aside'). Click 1: beside the
  // list, in the middle of the stage, which has been empty until now, the fifteen
  // pairs of the six that remain, an arc each, and the count against the trace's own
  // outcome: none. The caption says what "resolved", its interval and "tested jointly"
  // mean, and stays through click 2. Click 2: against a held-out continuation, at most four;
  // the paper does not say which, so no arc is marked: each count has a strip of fifteen
  // tiles, one per difference; for "at most four" four of them get an outline, all at once
  // (RS: a bound, not a count of filled tiles).
  // Click 3, the ruler, at the right, one click in three beats, each of which settles
  // before the next starts. First the own outcome's panel: a measuring stick as long as the
  // smallest difference the design could detect under that label (about 0.05 AUROC, the
  // paper's number; "80% power" is said as "resolved 80% of the time"), a dashed line down
  // from its end, and under it the label's fifteen observed differences as thin bars (a
  // sketch, no number of theirs is printed). Then the held-out continuation's panel (about
  // 0.04). Then the paper's sentence in the caption, without the two values that stand
  // beside the sticks: what the ruler shows, and not yet what follows from it. Against the own
  // outcome every bar ends well before the line: the six monitors lie within 0.025 of each
  // other. Against a held-out continuation most end before it and a few reach it. All bars
  // have one color: a difference at least as large as the detectable one is not thereby one
  // of the paper's "at most 4" resolved ones, and the picture does not mark it as such.
  // Click 4: the answer, and nothing of it before: the title gets its verdict ("cannot be
  // told apart"), under the two counts the words that the talk has to say with it pop, at
  // full strength (NOT_EQUAL: too small to detect, and that does not make them equal),
  // then the practice.
  // Every step adds to the picture of the step before: nothing that stands is moved or
  // taken away (on the last click the picture steps back, and that is all).
  // The caption is built up too, as on slides 11 and 12 (the fifth cold read of 2026-12-04:
  // until then every click replaced the whole caption, so why the three readers are set
  // aside had gone on click 1 while their rings stood to the end, and what "resolved" means
  // had gone on click 3). It has three rows (parts/part3.css): the forced-answer readers'
  // row, from the entrance on; what "resolved" means, from click 1 on; both stay to the last
  // click, fainter once the next line has arrived (PAST). The third row holds what one step
  // says and a later one replaces: "tested jointly" (clicks 1 and 2), the paper's sentence on
  // the ruler (click 3), the practice (click 4). So this slide's caption is 168px high, as
  // slide 11's is, and its picture 400px.
  const RD = (() => {
    const forced = READERS.filter((key) => !KEPT.includes(key));
    const rowY = 22;
    const pitch = 36;
    // Under the six: a rule and two lines (the range of their AUROCs, how it is scored),
    // `line` apart.
    const line = 27;
    const rangeY = rowY + (KEPT.length - 1) * pitch + 24;
    const asideY = rowY + KEPT.length * pitch + 76;
    const yOf = (key) => (KEPT.includes(key) ? rowY + KEPT.indexOf(key) * pitch : asideY + forced.indexOf(key) * pitch);
    return Object.freeze({ forced, yOf, rangeY, line, width: 484, height: 400, nameX: 320, spine: 348, bulge: 24 });
  })();
  // The pairs of the six, as arcs between their nodes.
  const PAIRS = Object.freeze(KEPT.flatMap((a, i) => KEPT.slice(i + 1).map((b, n) => Object.freeze({ a, b, span: n + 1 }))));
  // How the range under the six monitors is scored, in small print: of the scope the
  // extended draft's Table 4 gives ('p3.auroc_scope'), the scoring and the label. The label
  // matters here, where the next clicks count against each of the two; r = 0.5 is the cut of
  // every prefix in the talk (slides 2 and 6).
  const RANGE_SCOPE = (() => {
    const parts = t('p3.auroc_scope').split(', ');
    if (parts.length !== 3 || parts[0] !== 'within each question' || parts[1] !== LABEL_SET.own.chip) throw Deck.fail('part 3: the scope of the AUROCs of the extended draft’s Table 4 is no longer "within each question, own outcome" and the cut');
    return parts.slice(0, 2).join(', ');
  })();
  const readerRow = (key) => `
        <g class="p3-rd__row${KEPT.includes(key) ? '' : ' is-forced'}" data-reader="${key}">
          <text class="dk-draw__end" x="${RD.nameX}" y="${RD.yOf(key) + 8}">${t(`reader.${key}.name`)}</text>
          <circle cx="${RD.spine}" cy="${RD.yOf(key)}" r="9"/>
        </g>`;
  const readerRows = () => `
    <svg class="dk-draw p3-svg p3-rd" viewBox="0 0 ${RD.width} ${RD.height}" width="${RD.width}" height="${RD.height}">
      <g class="p3-rd__pairs">${PAIRS.map((pair) => `<path class="p3-rd__arc" d="M ${RD.spine} ${RD.yOf(pair.a)} A ${RD.bulge * pair.span} ${(RD.yOf(pair.b) - RD.yOf(pair.a)) / 2} 0 0 1 ${RD.spine} ${RD.yOf(pair.b)}"/>`).join('')}</g>
      ${[...KEPT, ...RD.forced].map(readerRow).join('')}
      <g class="p3-rd__range">
        <line class="dk-draw__axis" x1="8" x2="${RD.spine + 9}" y1="${RD.rangeY}" y2="${RD.rangeY}"/>
        <text x="8" y="${RD.rangeY + RD.line}">monitors: AUROC <tspan class="dk-draw__num">${t('readers.within_min')} to ${t('readers.within_max_kept')}</tspan></text>
        <text class="p3-rd__scope" x="8" y="${RD.rangeY + 2 * RD.line}">${RANGE_SCOPE}</text>
      </g>
    </svg>`;
  // The counts, a row for each label under its chip (motifs.labels): the count, and a strip
  // of one tile per difference, of which as many are marked as the count says. A count that
  // the paper gives as an upper bound ("at most 4") marks its tiles with an outline only and
  // all at once: filled tiles would say "exactly four".
  const RS = Object.freeze({
    pairs: v('test.pairs_kept'),
    rows: Object.freeze([
      Object.freeze({ key: 'own', count: v('test.resolved_own'), bound: false, said: `<b>${t('test.resolved_own')}</b>` }),
      Object.freeze({ key: 'held', count: v('test.resolved_held_max'), bound: /^at most /.test(t('test.resolved_held_max')), said: t('test.resolved_held_max').replace(/^(.*) (\d+)$/, '<span>$1</span><b>$2</b>') }),
    ]),
  });
  // "80% power" in the talk's words: resolved 80% of the time.
  const POWER = (() => {
    const power = Deck.fact('test.power');
    if (power.text !== `${power.value}% power`) throw Deck.fail('part 3: the paper no longer prints the power of slide 13 as a percentage');
    return `${power.value}% of the time`;
  })();
  // The ruler: a panel for each label, one under the other on one zero line. A stick is as
  // long as the smallest difference the design could detect under its label; its length and
  // the value beside it are all it says (no notches: a notch would need a unit of its own).
  // Under each stick fifteen bars, one per difference, at the stick's scale. The first
  // panel says what a bar is, over the bars' name ("each line = one of the 15", RULE.says:
  // the fifth cold read of 2026-12-04 could not tell what the row of thin lines was); the
  // second has the name alone. No scale is drawn under the bars: a stick with its value is
  // the scale, the picture has no free row under the panels, and a "0" beside a stick
  // would stand next to the counts' 0 and 4.
  // Their lengths are a sketch (in AUROC) that keeps to what the papers report: against the
  // own outcome the six monitors lie between 0.803 and 0.828, so no difference is longer
  // than that range is wide, and the longest bar is exactly that; against a held-out
  // continuation most differences are shorter than the stick and a few reach it (the
  // extended draft's App. E gives the six AUROCs against that label: three of the fifteen
  // differences pass 0.038), no more than the paper counts as resolved.
  // A bar that reaches the line is not thereby a resolved difference: "resolved" is the joint
  // test's interval excluding zero, and "at most 4" is not a count of bars. Until
  // 2026-12-04 each panel said under its name "(a sketch, not the test)" (SPEC.md, section
  // 7.17).
  const RULE = (() => {
    const perUnit = 5200;
    const widest = round3(v('readers.within_max_kept') - v('readers.within_min'));
    const seen = Object.freeze({
      own: Object.freeze([0.001, 0.002, 0.003, 0.004, 0.005, 0.006, 0.007, 0.009, 0.011, 0.013, 0.016, 0.019, 0.021, 0.023, widest]),
      held: Object.freeze([0.002, 0.004, 0.006, 0.009, 0.011, 0.013, 0.016, 0.019, 0.022, 0.025, 0.028, 0.032, 0.042, 0.043, 0.045]),
    });
    const tops = Object.freeze({ own: 86, held: 250 });
    // The bars' name, and over it in the first panel what a bar is.
    const name = 'observed differences';
    const says = Object.freeze({ own: Object.freeze([`each line = one of the ${t('test.pairs_kept')}`, name]), held: Object.freeze([name]) });
    const sticks = Object.freeze(['own', 'held'].map((key) => {
      const detect = v(`r5.detect_${key}`);
      return Object.freeze({
        key, detect, fact: `r5.detect_${key}`, top: tops[key], len: Math.round(detect * perUnit),
        seen: seen[key], reach: seen[key].filter((d) => d >= detect).length, says: says[key],
      });
    }));
    const [own, held] = sticks;
    if (sticks.some((stick) => stick.seen.length !== RS.pairs || stick.seen.some((d, i) => i && d < stick.seen[i - 1]))) throw Deck.fail('part 3: each panel of slide 13’s ruler no longer has one bar per difference, shortest first');
    if (!(widest > 0) || Math.max(...own.seen) !== widest || own.reach !== 0) throw Deck.fail('part 3: the own-outcome bars of slide 13 no longer stay within the range of the six monitors, short of the stick');
    if (!(held.reach > 0) || held.reach > v('test.resolved_held_max') || !(held.seen.length - held.reach > held.seen.length / 2)) throw Deck.fail('part 3: the held-out bars of slide 13 no longer show most differences short of the stick and at most four reaching it');
    return Object.freeze({ width: 640, height: 400, x0: 24, perUnit, h: 24, sticks, barsAt: 34, pitch: 7, barH: 5, labelX: 24 + own.len + 20, line: 30 });
  })();
  const ruleBarY = (stick, i) => stick.top + RULE.barsAt + i * RULE.pitch;
  const ruleBottom = (stick) => ruleBarY(stick, stick.seen.length - 1) + RULE.barH + 6;
  const ruler = () => `
    <svg class="dk-draw p3-svg p3-rule" viewBox="0 0 ${RULE.width} ${RULE.height}" width="${RULE.width}" height="${RULE.height}">
      <g class="p3-rule__what">
        <text x="${RULE.x0}" y="28"><tspan class="p3-rule__term">Detectable:</tspan> a true difference</text>
        <text x="${RULE.x0}" y="62">this large is resolved ${POWER}</text>
      </g>
      <line class="p3-rule__zero dk-draw__axis" x1="${RULE.x0}" x2="${RULE.x0}" y1="${RULE.sticks[0].top - 8}" y2="${ruleBottom(RULE.sticks[RULE.sticks.length - 1])}"/>
      ${RULE.sticks.map((stick) => `
      <g class="p3-rule__panel" data-panel="${stick.key}">
        ${stick.seen.map((d, i) => `<rect class="p3-rule__seen" data-seen="${stick.key}-${i}" x="${RULE.x0}" y="${ruleBarY(stick, i)}" width="${Math.max(RULE.barH, Math.round(d * RULE.perUnit))}" height="${RULE.barH}" rx="2"/>`).join('')}
        <line class="p3-rule__guide" x1="${RULE.x0 + stick.len}" x2="${RULE.x0 + stick.len}" y1="${stick.top + RULE.h}" y2="${stick.top + RULE.h}"/>
        <g class="p3-rule__stick">
          <rect x="${RULE.x0}" y="${stick.top}" width="0" height="${RULE.h}" rx="4"/>
        </g>
        <text class="p3-rule__value dk-draw__num dk-draw__pop" x="${RULE.labelX}" y="${stick.top + RULE.h / 2 + 9}">about ${t(stick.fact)} AUROC</text>
        <text class="p3-rule__label" x="${RULE.labelX}" y="${stick.top + RULE.barsAt + 20}">${LABEL_SET[stick.key].chip}</text>
        ${stick.says.map((words, j) => `<text class="p3-rule__name" x="${RULE.labelX}" y="${stick.top + RULE.barsAt + 20 + (j + 1) * RULE.line}">${words}</text>`).join('\n        ')}
      </g>`).join('')}
    </svg>`;
  // Lines that the short paper's text does not carry as one phrase. "Jointly" is the paper's
  // "simultaneous intervals when comparing many reader pairs" (its Methods, "Evaluation");
  // "resolved" is the extended draft's word for a difference whose interval excludes zero.
  // The interval is the paper's bootstrap confidence interval over questions, at the level
  // the extended draft prints ('test.interval_level', 95%); and with equal readers the
  // joint test resolves at least one difference in 3% to 6% of datasets (own outcome), which
  // the caption says as "rarely" and prints no number of.
  Deck.addFacts({
    'p3.bootstrap': Object.freeze({ src: 'course', where: 'Methods, Evaluation', text: 'bootstrap confidence intervals over questions',
      file: 'sources/course-paper/cs6120-final-paper.txt:159-160: "We use bootstrap confidence intervals over questions"' }),
    'p3.jointly_rare': paper('Table 5', at('sections_v2/06_readers.tex:67', 'if equal: expected; $P(\\ge 1)$ & 0.05--0.10; 0.03--0.06'), { text: 'chance rarely resolves even one' }),
    'p3.simultaneous': Object.freeze({ src: 'course', where: 'Methods, Evaluation', text: 'simultaneous intervals when comparing many reader pairs',
      file: 'sources/course-paper/cs6120-final-paper.txt:160: "simultaneous intervals when comparing many reader pairs"' }),
    'p3.excluding_zero': paper('Table 5; abstract', [at('sections_v2/06_readers.tex:65', 'Excluding 0, simultaneous'), at('sections_v2/00_abstract.tex:11', 'simultaneous 95\\% intervals resolve no reader difference')], { text: 'Excluding 0' }),
  });
  // The paper's sentence on what the design could detect, without its two values: each
  // stands beside its stick, with the unit, right over the caption.
  const DETECT_SAYS = (() => {
    const values = ` about ${t('r5.detect_own')} and ${t('r5.detect_held')} AUROC,`;
    if (!t('r5.detect').includes(`${values} ${t('r5.larger')}.`)) throw Deck.fail('part 3: the paper no longer gives the two detectable differences in the sentence slide 13 shortens');
    return t('r5.detect').replace(values, '');
  })();
  // The forced-answer readers' row of the caption, which stays to the last click: who (the
  // paper's "the three forced-answer readers", 'r5.forced', without the count that the three
  // rings show) and, in the paper's clause, when and why they are set aside
  // ('r5.set_aside'; the paper sets that clause in brackets behind their name). Said as a
  // term and what it names, like the rows under it, the row is one line in a wide face too:
  // as a sentence ("The three ... are set aside ...") it took two lines in Verdana, and
  // the caption has no fourth row.
  const FORCED_SAYS = (() => {
    const named = /^the three (forced-answer readers)$/.exec(t('r5.forced'));
    if (!named) throw Deck.fail('part 3: the paper no longer names "the three forced-answer readers" that slide 13 sets aside');
    return `<b>${named[1].replace(/^f/, 'F')}:</b> ${t('r5.set_aside')}.`;
  })();
  const RESOLVE_SAYS = Object.freeze({
    aside: FORCED_SAYS,
    // Two lines: what "resolved" means, which stays to the last click, and under it what
    // "tested jointly" means, which gives its row to the ruler's sentence.
    resolved: [
      `<b>Resolved:</b> the ${t('test.interval_level')} bootstrap <b>interval</b> of the difference excludes zero.`,
      `<b>Tested jointly:</b> all ${t('test.pairs_kept')} intervals are widened together, so ${t('p3.jointly_rare')}.`,
    ],
    detect: DETECT_SAYS,
  });
  // The two lines of `resolved` by what becomes of them.
  const RESOLVE_LINES = (() => {
    const [stays, goes] = RESOLVE_SAYS.resolved;
    if (RESOLVE_SAYS.resolved.length !== 2 || !stays.startsWith('<b>Resolved:</b>') || !goes.startsWith('<b>Tested jointly:</b>')) throw Deck.fail('part 3: the caption of slide 13 no longer says "resolved" in the row that stays and "tested jointly" under it');
    return Object.freeze({ stays: '[data-says-line="resolved:0"]', goes: '[data-says-line="resolved:1"]' });
  })();
  // What the last click says with the verdict, under the two counts, on two lines: the
  // differences are too small to detect (the words of the paper's conclusion, 'end.detect',
  // which the closing slide says again), and that does not make the monitors equal. The
  // second line is ours, a statement the talk has to make (tools/selftest.mjs,
  // BOUNDARIES). Until 2026-12-04 it was the second half of the title, shown with the
  // ruler, and the ruler's caption ended on "Not resolved: too small to detect, not shown
  // to be equal."; both said the answer before the last click.
  const NOT_EQUAL = (() => {
    const small = /too small to detect$/.exec(t('end.detect'));
    if (!small) throw Deck.fail('part 3: the paper’s conclusion no longer calls the differences between monitors "too small to detect"');
    return Object.freeze([`${small[0].replace(/^t/, 'T')}:`, 'that does not make them equal.']);
  })();

  Deck.register({
    id: 'p3-resolve',
    part: PART,
    kicker: RESULTS,
    // The title opens on the subject of the paper's sentence, and its verdict waits for the
    // last click, when the two counts and the ruler have shown it. The head under it asks
    // "Which monitor is best?" from the entrance on. What the title's second half said until
    // 2026-12-04, that this does not make the monitors equal, arrives with the verdict,
    // under the counts (NOT_EQUAL).
    title: verdictTitle(5, 'Most monitor differences'),
    cues: [],
    cite: [{ src: 'course', where: 'Methods; Results 5' }, { src: 'paper', where: 'Tables 4, 5' }],
    html: `
      <div class="dk-res p3-resolve">
        ${kit.resultTop(5)}
        <div class="dk-res__picture">
          ${readerRows()}
          <div class="p3-rs">
            <p class="p3-rs__what">${t('test.pairs_kept')} differences, tested jointly.<br>Resolved against:</p>
            ${RS.rows.map((row) => `
            <div class="p3-rs__row" data-row="${row.key}"${row.bound ? ' data-bound="most"' : ''}>
              <span class="dk-chip"${row.key === 'held' ? ' data-tone="hidden"' : ''}>${LABEL_SET[row.key].chip}</span>
              <p class="p3-rs__n">${row.said}</p>
              <span class="p3-rs__tiles">${util.range(RS.pairs).map(() => '<i></i>').join('')}</span>
            </div>`).join('')}
            <p class="p3-rs__equal">${NOT_EQUAL.join('<br>')}</p>
          </div>
          ${ruler()}
        </div>
        ${resultSays(RESOLVE_SAYS, 5)}
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      // Nine readers, three of them forced-answer readers; the arcs are the pairs of the
      // other six, as many as the paper counts.
      if (READERS.length !== fact('readers.count').value || RD.forced.length !== fact('r5.forced').value || RD.forced.some((key) => !fact(`reader.${key}.name`).forced) || (KEPT.length * (KEPT.length - 1)) / 2 !== RS.pairs || PAIRS.length !== RS.pairs) throw new Error('the nodes and arcs of slide 13 are no longer the nine readers and the fifteen pairs of the six that remain');
      // The two counts, as the paper prints them: none, and at most four.
      if (fact('test.resolved_own').value !== 0 || fact('test.resolved_held_max').text !== `at most ${fact('test.resolved_held_max').value}` || !(fact('test.resolved_held_max').value < RS.pairs) || !ctx.q('.p3-rs__row[data-row="held"][data-bound="most"] .p3-rs__n b')) throw new Error('the counts of slide 13 are no longer the paper’s "none" and "at most four" of fifteen');
      // The sticks are the paper's two numbers, the own outcome's the longer; "80% of the
      // time" is its 80% power.
      if (!fact('r5.detect').text.includes(`about ${t('r5.detect_own')} and ${t('r5.detect_held')} AUROC, ${t('r5.larger')}`) || !(fact('r5.detect_held').value < fact('r5.detect_own').value) || !/with 80% power/.test(fact('test.power').file) || DETECT_SAYS !== `The smallest differences our design could detect are ${t('r5.larger')}.`) throw new Error('the paper no longer prints the two detectable differences that the sticks of slide 13 measure');
      // The range under the six monitors is the lowest and the highest of their
      // within-question AUROCs in the extended draft's Table 4.
      const within = KEPT.map((key) => fact(`reader.${key}.within`).value);
      if (Math.min(...within) !== fact('readers.within_min').value || Math.max(...within) !== fact('readers.within_max_kept').value || KEPT.length !== fact('readers.kept').value) throw new Error('the range of slide 13 is no longer the lowest and the highest AUROC of the six monitors');
      // The plain words of click 1: a bootstrap interval over questions at the extended
      // draft's level, and a joint test under which chance rarely resolves a difference.
      if (!/bootstrap confidence intervals over questions/.test(fact('p3.bootstrap').text) || fact('test.interval_level').value !== 95 || !/question-cluster percentile interval/.test(fact('test.interval_level').file) || !/0\.03--0\.06/.test(fact('p3.jointly_rare').file)) throw new Error('the papers no longer describe the intervals and the joint test as slide 13 says them');
      // The words the slide has to keep, and what its head and practice say.
      if (!/^set aside after we saw their results/.test(fact('r5.set_aside').text) || !/simultaneous intervals/.test(fact('p3.simultaneous').text) || !/^Excluding 0/.test(fact('p3.excluding_zero').text) || !/jointly/.test(Deck.motifs.practices[RESULT_SET[4].practice - 1].text) || !/too small to detect/.test(fact('end.detect').text)) throw new Error('the paper no longer says what slide 13 has to keep on screen');
      const forced = ctx.qa('.p3-rd__row.is-forced');
      const tiles = (row) => ctx.qa(`.p3-rs__row[data-row="${row}"] .p3-rs__tiles i`);
      // A count lands: its label, its strip of tiles, then the number; the tiles that the
      // count names are marked first, one after another, or all at once when the count is
      // an upper bound.
      const land = (step, row, when) => {
        step.tween(`.p3-rs__row[data-row="${row.key}"] .dk-chip`, { opacity: [0, 1] }, { at: when });
        step.tween(tiles(row.key), { opacity: [0, 1] }, { at: when + 300, stagger: 40, dur: dur.micro });
        const filled = when + 300 + RS.pairs * 40 + 300;
        tiles(row.key).slice(0, row.count).forEach((tile, i) => step.cls(tile, 'is-on', { at: filled + (row.bound ? row.count - 1 : i) * 150 }));
        step.tween(`.p3-rs__row[data-row="${row.key}"] .p3-rs__n`, POP, { at: filled + row.count * 150 + 200, dur: dur.enter, ease: 'back' });
      };

      // Enter: the question, then nine named readers at the left, where the list stays; the
      // three forced-answer readers turn gray.
      const enter = ctx.step({ label: 'result 5 of 5: nine readers, three set aside' });
      kit.enterResult(enter);
      enter.tween('.p3-rd__row', { opacity: [0, 1] }, { at: 500, stagger: 110, dur: dur.micro });
      const rangeAt = 500 + READERS.length * 110 + 300;
      enter.tween('.p3-rd__range', { opacity: [0, 1] }, { at: rangeAt });
      const asideAt = rangeAt + 1100;
      kit.say(enter, 'aside', [asideAt - 200]);
      enter.tween(forced, { opacity: [1, 0.6] }, { at: asideAt, stagger: 200 });
      enter.cls(forced, 'is-aside', { at: asideAt, stagger: 200 });
      enter.hold(300);

      // Click 1: fifteen pairs, an arc each; against the trace's own outcome, none resolved.
      const own = ctx.step({ label: 'own outcome: none of fifteen differences resolved' });
      // The list stays where it is: the arcs arrive on it, then the count beside it. In the
      // caption the forced-answer readers' row steps back and stays, and the two terms of
      // the count arrive under it.
      const paired = 200;
      const counted = paired + PAIRS.length * 60;
      own.tween('.p3-rd__arc', { opacity: [0, 1] }, { at: paired, stagger: 60, dur: dur.micro });
      own.show('.p3-rs__what', { at: counted, rise: 0 });
      own.tween('[data-says="aside"]', { opacity: [1, PAST] }, { at: counted, dur: dur.micro });
      kit.say(own, 'resolved', [counted + 300, counted + 900]);
      land(own, RS.rows[0], counted + 500);
      own.hold(300);

      // Click 2: against a held-out continuation, at most four.
      const held = ctx.step({ label: 'held-out continuation: at most four' });
      land(held, RS.rows[1], 200);
      held.hold(300);

      // Click 3, the ruler, in three beats that each settle before the next starts: what
      // "detectable" means and the own outcome's panel (its stick, the line down from the
      // stick's end, then its observed differences); the held-out continuation's panel; and
      // only then the paper's sentence on what the two panels show. The caption of clicks 1
      // and 2 stays until the third beat; then "resolved" steps back and stays, and "tested
      // jointly" gives its row to the sentence. The title still holds its verdict back.
      const rule = ctx.step({ label: 'the ruler: the smallest detectable difference is larger than most observed ones' });
      const BEAT = Object.freeze({ at: 900, stick: 300, bars: 1700, perBar: 40, grow: 400, rest: 900 });
      const beatLen = BEAT.bars + (RS.pairs - 1) * BEAT.perBar + BEAT.grow + BEAT.rest;
      const panelAt = (n) => BEAT.at + n * beatLen;
      const measured = panelAt(RULE.sticks.length);
      rule.tween('.p3-rule__what', { opacity: [0, 1] }, { at: 300 });
      rule.tween('.p3-rule__zero', { opacity: [0, 1] }, { at: 700 });
      RULE.sticks.forEach((stick, n) => {
        const at0 = panelAt(n);
        const panel = `.p3-rule__panel[data-panel="${stick.key}"]`;
        const sticks = at0 + BEAT.stick;
        rule.tween(`${panel} .p3-rule__label`, { opacity: [0, 1] }, { at: at0 });
        rule.tween(`${panel} .p3-rule__stick`, { opacity: [0, 1] }, { at: sticks, dur: dur.micro });
        rule.tween(`${panel} .p3-rule__stick rect`, { 'attr:width': [0, stick.len] }, { at: sticks, dur: dur.move, ease: 'inOut' });
        rule.tween(`${panel} .p3-rule__guide`, { opacity: [0, 1] }, { at: sticks + dur.move, dur: dur.micro });
        rule.tween(`${panel} .p3-rule__guide`, { 'attr:y2': [stick.top + RULE.h, ruleBottom(stick)] }, { at: sticks + dur.move, dur: dur.enter, ease: 'in' });
        // The value with its unit is a long line at the stage's right edge: it arrives with
        // the kit's small overshoot, which keeps it on the stage.
        rule.tween(`${panel} .p3-rule__value`, POP, { at: sticks + dur.move + 200, dur: dur.enter, ease: 'back' });
        rule.tween(`${panel} .p3-rule__name`, { opacity: [0, 1] }, { at: at0 + BEAT.bars - 200 });
        stick.seen.forEach((d, i) => {
          rule.tween(`[data-seen="${stick.key}-${i}"]`, { opacity: [0, 1] }, { at: at0 + BEAT.bars + i * BEAT.perBar, dur: dur.micro });
          rule.tween(`[data-seen="${stick.key}-${i}"]`, { 'attr:width': [0, Math.max(RULE.barH, Math.round(d * RULE.perUnit))] }, { at: at0 + BEAT.bars + i * BEAT.perBar, dur: BEAT.grow, ease: 'out' });
        });
      });
      rule.tween(RESOLVE_LINES.goes, { opacity: [1, 0] }, { at: measured - 300, dur: dur.micro });
      rule.tween(RESOLVE_LINES.stays, { opacity: [1, PAST] }, { at: measured - 300, dur: dur.micro });
      kit.say(rule, 'detect', [measured]);
      rule.hold(400);

      // Click 4: the answer, which no step before has shown. The three parts of the picture
      // step back; the title gets its verdict, the words that go with it pop under the two
      // counts, at full strength, then the practice (kit.conclude brings it): it takes the
      // sentence's row, and the two rows over it stay, so the caption is not emptied.
      const ends = ctx.step({ label: 'the answer: cannot be told apart; that does not make them equal; recommendation: test jointly, state the smallest detectable difference' });
      conclude(ends, { leaves: 'detect', dims: '.p3-rd, .p3-rs__what, .p3-rs__row, .p3-rule' });
      revealTitle(ctx, ends, 0);
      ends.tween('.p3-rs__equal', POP, { at: 300, dur: dur.enter, ease: 'back' });
      ends.hold(300);
    },
  });

  // ---------------------------------------------------------------- slide 14: conclusion
  // The paper's conclusion as three points, a clause of its one sentence ('end.sentence') to
  // a line: each behind the number of the result it sums up, as a result slide's head is
  // marked, and with its verdict in the color of a result title's second half. The entrance
  // brings the course block, the three points in their place, and under them the scope line
  // of the motivation slide as one quiet line. Clicks 1 to 4: the four practices in the
  // paper's words and order, numbered, one a click, each as the presenter reads it. Click 5:
  // the paper's limitations in one quiet row, and the last state.
  // No click moves anything: every block has its place in the last state from the entrance
  // on, shown or not.
  // By the user's rulings of 2026-12-04 the entrance is an ordinary one (until then the
  // statement stood alone, enlarged, in the middle of an empty stage, and a click set it in
  // its place: the talk keeps that for its two peaks, slides 4 and 9), the question the
  // paper leaves open, with its pilot, is neither shown nor said, and the statement is the
  // three points and not three centered lines of white over the scope line in a frame, which
  // read as a disclaimer.
  // The limits are one row since the user's ruling of 2026-12-03 (after the fourth cold
  // read): the paper's four in its order, the kind of hint and the benchmark, what follows
  // for a model influenced silently, the second task, and "exploratory", each said shorter
  // than 'limit.*' prints it. The second task is back in the row since the first cold read
  // of the whole deck (2026-12-06): slide 4 brings it, no result is from it, and the row
  // said "one benchmark"; it is named in slide 4's words, "second task: a limited check",
  // and "results" left the limit before it so that the four stay one row. That almost
  // every trace mentions the hint stands on slide 4 and is said here by the presenter. By the same ruling the paper's
  // answer to "Did we solve the problem?" ('solve.*') is said and not printed, and the
  // slide and the script say nothing of where the work goes next.
  const CLOSE = Object.freeze({
    limits: Object.freeze([
      t('limit.one_hint').replace(/ on one benchmark, and .*$/, ', one benchmark'),
      t('limit.silent').replace(' that is ', ' ').replace(/^results /, ''),
      t('limit.second').replace(/^the deception task is only /, 'second task: '),
      t('limit.exploratory'),
    ]),
    // The statement as three points: each clause of 'end.sentence' is one of the
    // conclusion's three statements, and the presenter says them one after another. A point
    // is a clause without the comma and the "and" that join it to the next, its first
    // letter a capital; `result` is the result it sums up, and `verdict` the words at its
    // end that are set in the color of a result title's second half.
    points: (() => {
      const marks = [{ result: 1, verdict: 'only under a condition' }, { result: 3, verdict: 'not timing' }, { result: 5, verdict: 'too small to detect' }];
      const clauses = t('end.sentence').replace(/\.$/, '').split(/, (?:and )?/);
      if (clauses.length !== marks.length) throw Deck.fail('part 3: the statement of slide 14 no longer has three clauses, one for each statement of the paper’s conclusion');
      return Object.freeze(clauses.map((clause, i) => {
        const { result, verdict } = marks[i];
        if (!clause.endsWith(` ${verdict}`)) throw Deck.fail(`part 3: clause ${i + 1} of the statement of slide 14 no longer ends on "${verdict}"`);
        const text = clause.charAt(0).toUpperCase() + clause.slice(1);
        return Object.freeze({ result, text, lead: text.slice(0, -verdict.length), verdict });
      }));
    })(),
    cite: Object.freeze([{ src: 'course', where: 'Results; Conclusion' }]),
    // In ms: when the scope line arrives on the entrance, once the three points stand, and
    // when a click's practice does.
    scopeAt: 900, recAt: 100,
    // The label of the click that brings a practice: its number and its first clause, which
    // is what the presenter reads out.
    recLabel: (practice) => `recommendation ${practice.n}: ${practice.text.replace(/,.*$/, '').replace(/^./, (c) => c.toLowerCase())}`,
  });

  Deck.register({
    id: 'p3-close',
    part: PART,
    layout: 'bare',
    kicker: kicker(PART, 'Conclusion'),
    title: t('end.sentence').replace(/\.$/, ''),
    cite: CLOSE.cite,
    html: `
      <div class="p3-close">
        <div class="dk-kicker p3-close__kicker">${kicker(PART, 'Conclusion')}</div>
        <div class="p3-close__body">
          <div class="p3-close__head">
            <div class="p3-close__say">${CLOSE.points.map((point) => `
              <p class="p3-close__point" data-result="${point.result}"><span class="p3-close__result">Result ${point.result}</span> <span class="p3-close__clause">${point.lead}<em>${point.verdict}</em></span></p>`).join('')}
            </div>
            <p class="p3-close__scope">${Deck.motifs.scope}</p>
          </div>
          <div class="p3-close__recs">
            <span class="p3-close__tag">Recommendations</span>
            ${Deck.motifs.practices.map((practice) => `<p class="dk-rec" data-practice="${practice.n}"><span class="dk-rec__tag">${practice.n}</span><span class="dk-rec__move">${practice.text}</span></p>`).join('')}
          </div>
          <div class="p3-close__limits">
            <span class="p3-close__tag">Limits</span>
            <div class="p3-close__rows">${CLOSE.limits.map((limit) => `<span class="p3-close__limit">${limit}</span>`).join('')}</div>
          </div>
        </div>
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      // The statement's three clauses are the conclusion's three statements; the three
      // points are those clauses, word for word, and each sums up the result it names.
      if (`${CLOSE.points[0].text}, ${CLOSE.points[1].text.replace(/^./, (c) => c.toLowerCase())}, and ${CLOSE.points[2].text.replace(/^./, (c) => c.toLowerCase())}.` !== fact('end.sentence').text) throw new Error('the three points of slide 14 no longer hold the words of the paper’s conclusion');
      if (!RESULT_SET[CLOSE.points[0].result - 1].head.endsWith(CLOSE.points[0].verdict) || !/alarms too late$/.test(RESULT_SET[CLOSE.points[1].result - 1].head) || !/^Most monitor differences/.test(RESULT_SET[CLOSE.points[2].result - 1].head)) throw new Error('the three points of slide 14 no longer sum up results 1, 3 and 5');
      if (!fact('end.bound').text.startsWith('A resampling ceiling bounds prefix monitors only under') || !fact('end.sentence').text.startsWith('A resampling ceiling bounds prefix monitors only under a condition, ') || !fact('end.sentence').text.includes(`, ${fact('end.timing').text.replace(/^R/, 'r')}, `) || !/too small to detect\.$/.test(fact('end.sentence').text) || !/too small to detect/.test(fact('end.detect').text)) throw new Error('the paper’s conclusion no longer says what the statement of slide 14 says');
      // The four practices are the paper's four, in its order.
      if (Deck.motifs.practices.length !== fact('practice.count').value || Deck.motifs.practices.some((practice, i) => practice.fact !== `practice.${i + 1}` || practice.n !== i + 1)) throw new Error('the recommendations of slide 14 are no longer the paper’s four, in its order');
      // The one row of limits keeps the paper's words.
      if (CLOSE.limits.join(' | ') !== 'one kind of hint, one benchmark | may not carry over to a model influenced silently | second task: a limited check | most analyses are exploratory') throw new Error('the paper’s limitations no longer say what the one row of slide 14 prints');

      // Enter: the course block and the three points, in their places from the first frame
      // on, then the scope line under them.
      const enter = ctx.step({ label: 'the conclusion, and its scope: about scoring, not about how monitorable reasoning is' });
      enter.show('.p3-close__kicker', { at: 0, rise: 0 });
      enter.show('.p3-close__say', { at: 0, dur: dur.move });
      enter.show('.p3-close__scope', { at: CLOSE.scopeAt });
      enter.hold(300);

      // A click a practice: the presenter reads one out, and it arrives. The tag comes with
      // the first.
      Deck.motifs.practices.forEach((practice, i) => {
        const rec = ctx.step({ label: CLOSE.recLabel(practice) });
        if (i === 0) rec.show('.p3-close__recs .p3-close__tag', { at: 0, rise: 0 });
        rec.show(`.p3-close__recs .dk-rec[data-practice="${practice.n}"]`, { at: CLOSE.recAt });
        rec.hold(300);
      });

      // The answer to "Did we solve the problem?" is said during this click, not printed.
      const limits = ctx.step({ label: 'the limits; said only: did we solve the problem? partly' });
      limits.show(ctx.qa('.p3-close__limits > *'), { at: 200, rise: 0 });
      limits.hold(300);
    },
  });
})();
