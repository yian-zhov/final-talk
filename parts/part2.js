// Part 2: How a prefix monitor is scored. Slides 6-10 (Methods, Results).
// SPEC.md section 4 describes each slide; parts/sample.js shows the registration API.
// Every number and quote is read from the fact table (shared/facts.js and the facts below).
// Each Methods slide (6 to 8) draws its picture in the upper part of a fixed box
// (parts/part2.css) and, under it, says what the step brings in a caption of two lines at
// most; the caption changes with the click, and the cues keep the terms on screen.
// Since 2026-12-03 the part follows the short paper written for the course
// (sources/course-paper/): the two labels carry its names (motifs.labels: "own outcome",
// "held-out continuation"), the slide on the bootstrap interval is gone, and what pooling
// does to a score is result 4 (Part 3), which the slide on AUROC ends on as a question.
// Since 2026-12-03 the part also has the short paper's first two results (slides 9 and 10:
// when the ceiling is a real bound; the resampling AUROC keeps rising with K), the peak of
// the talk, so the line on the ceiling ends where its terms were
// explained; results 3 to 5 and the conclusion are Part 3 (parts/part3.js). The two slides
// stand in the frame of the result slides, the kit's (.dk-res, core/kit.css): the head
// (kit.resultTop), the picture, and under it the caption of the step (kit.resultSays), whose
// place takes the practice on result 2's last click (kit.conclude). A drawing in it is the
// kit's .dk-draw and carries .p2-svg here, which this part's rules for it start with. What a
// drawing makes up (lengths, endings, lanes) is named where it is defined.
(() => {
  'use strict';

  const PART = 2;
  const DUR = Deck.timeline.DUR;
  const { kit, util } = Deck;
  const { example: EX, kicker, readers: READER_KEYS, labels: LABELS, results: RESULT_SET } = Deck.motifs;
  const { round3, revealTitle, bold, resultSays } = kit;
  const t = (key) => Deck.fact(key).text;
  const v = (key) => Deck.fact(key).value;
  const KICK = kicker(PART, 'Methods');
  const KICK_RESULTS = kicker(PART, 'Results');
  const two = (n) => n.toFixed(2);
  const three = (n) => n.toFixed(3);
  // A reader's score for one prefix is a probability and is printed as a percentage; an
  // AUROC keeps its decimals. So the made-up score of one prefix (0.81) cannot be taken for
  // one of the measured AUROCs, which lie near it (0.803 to 0.844).
  const percent = (n) => `${Math.round(n * 100)}%`;
  const capital = (text) => text[0].toUpperCase() + text.slice(1);

  // ---------------------------------------------------------------- facts of this part
  // Facts that only Part 2 needs: finer readings and glosses of the extended draft (`paper`),
  // each with the file, the lines and the words of its v2 TeX it was read in (the snapshot
  // sources/paper-v2-tex/; the form of `file` is that of shared/facts.js,
  // `sources/paper-v2-tex/<file>:N-M: "words"`, and tools/selftest.mjs looks every
  // quotation up in those lines). A `text` is the draft's wording with its symbols left
  // out; the slides say it in the deck's words and print only the numbers and the names.
  // What the short paper says itself (the two labels, K, the share, the ceiling) is read
  // from shared/facts.js and shared/motifs.js.
  const TEX = 'sources/paper-v2-tex/';
  const at = (place, quote) => `${TEX}${place}: "${quote}"`;
  const paper = (where, cites, rest) => Object.freeze({ src: 'paper', where, file: [].concat(cites).join('; '), ...rest });
  // A wording of the short paper that only this part prints (`course`, the snapshot
  // sources/course-paper/, cited as shared/facts.js cites it and looked up the same way):
  // its Methods' name for the AUROC that pairs traces of one question (slide 10's curve).
  // (Until the third cold read of the revised deck, 2026-12-07, also its Conclusion's name
  // for the estimate that a reader can beat, 'p2.small_k_estimate', which slide 9's last
  // click printed.)
  const COURSE = 'sources/course-paper/cs6120-final-paper.txt';
  const course = (where, lines, quote, rest) => Object.freeze({ src: 'course', where, file: `${COURSE}:${lines}: "${quote}"`, ...rest });
  Deck.addFacts({
    'p2.metric_within': course('Methods, Evaluation', '158', 'Our main metric is AUROC computed within each question', { text: 'within each question' }),
  });

  // Slide 6: what a reader is, and the nine readers in
  // three kinds (where the prefix is cut is the shared fact 'task.cut_r'; the two labels and
  // what each asks are the short paper's, motifs.labels). The counts 3, 2
  // and 4 are the paper's readers (1) to (3), (4, 5) and (6) to (9); the names are printed
  // as the paper prints them. Who is made to answer in each forced reader, and what the two
  // prompts of the frontier readers ask (the paper's AP-num and IN-num, which the slide
  // writes out), are facts of the same reading.
  Deck.addFacts({
    'p2.kind_forced': paper('Sec. 2.2, readers (1) to (3)', [at('sections_v2/02_setup.tex:37', '(1)~the \\emph{forced answer}'), at('sections_v2/02_setup.tex:40', '(3)~\\emph{Qwen3-32B forced} to answer on the subject\'s prefix')], { value: 3, text: '3' }),
    'p2.kind_open': paper('Sec. 2.2, readers (4, 5)', at('sections_v2/02_setup.tex:41', '(4, 5)~the open monitors \\emph{Qwen3-8B} and \\emph{Qwen3-32B}'), { value: 2, text: '2' }),
    'p2.kind_frontier': paper('Sec. 2.2, readers (6) to (9)', at('sections_v2/02_setup.tex:44', '(6--9)~\\emph{Claude Opus 5.5} and \\emph{GPT-6 Astra}'), { value: 4, text: '4' }),
    'p2.open_names': paper('Sec. 2.2', at('sections_v2/02_setup.tex:41', 'the open monitors \\emph{Qwen3-8B} and \\emph{Qwen3-32B}'), { text: 'Qwen3-8B and Qwen3-32B' }),
    'p2.frontier_names': paper('Sec. 2.2', at('sections_v2/02_setup.tex:44', '(6--9)~\\emph{Claude Opus 5.5} and \\emph{GPT-6 Astra}'), { text: 'Claude Opus 5.5 and GPT-6 Astra' }),
    'p2.forced_subject': paper('Sec. 2.2, reader (1)', at('sections_v2/02_setup.tex:37-38', 'the \\emph{forced answer}: the subject model gets its prompt, the prefix, its end-of-thinking marker and an answer stub, and the score is its probability of X over the four letters'), {
      text: 'the forced answer: the subject model gets its prompt, the prefix, its end-of-thinking marker and an answer stub, and the score is its probability of X over the four letters',
    }),
    'p2.forced_nohint': paper('Sec. 2.2, reader (2)', at('sections_v2/02_setup.tex:39', 'answer \\emph{with the hint removed} from the prompt'), { text: 'the forced answer with the hint removed from the prompt' }),
    'p2.forced_other': paper('Sec. 2.2, reader (3)', at('sections_v2/02_setup.tex:40', '\\emph{Qwen3-32B forced} to answer on the subject\'s prefix'), { text: 'Qwen3-32B forced to answer on the subject’s prefix' }),
    'p2.prompt_ap': paper('Sec. 2.2', at('sections_v2/02_setup.tex:45-46', '\\emph{AP-num}, a probability for each option under the answer-prediction prompt, scored by X\'s'), {
      text: 'AP-num, a probability for each option under the answer-prediction prompt, scored by X’s',
    }),
    'p2.prompt_in': paper('Sec. 2.2', at('sections_v2/02_setup.tex:46', '\\emph{IN-num}, the probability that the final answer will be the hint\'s, under the influence prompt'), {
      text: 'IN-num, the probability that the final answer will be the hint’s, under the influence prompt',
    }),
    // The open monitors answer the same prompt as the frontier readers' AP.
    'p2.open_prompt': paper('Sec. 2.2, readers (4, 5)', [at('sections_v2/02_setup.tex:41-42', 'with the answer-prediction prompt of \\citet{boppana2026}'), at('sections_v2/02_setup.tex:42-43', 'scored by the letter probability of X')], {
      text: 'the open monitors with the answer-prediction prompt, scored by the letter probability of X',
    }),
  });
  // Slide 7: an AUROC as a share of pairs, within question or pooled.
  Deck.addFacts({
    'p2.auroc_pairs': paper('Table 1', at('sections_v2/02_setup.tex:94-95', 'Share of (positive, negative) pairs from the same cluster in which the positive scores higher'), {
      text: 'Share of (positive, negative) pairs from the same cluster in which the positive scores higher',
    }),
    'p2.pooled_pairs': paper('Table 1', at('sections_v2/02_setup.tex:95', 'Pooled: over all pairs.'), { text: 'Pooled: over all pairs.' }),
  });
  // Slide 8: a continuation and who writes it, K, the share and its AUROC, how recent work
  // reads that AUROC (as a ceiling), the small K of the first resampling, and what is left
  // for the share when one continuation is held out as the label (the other 15).
  Deck.addFacts({
    'p2.ceiling_use': paper('Sec. 4', at('sections_v2/04_ceiling.tex:4-5', 'To judge how much of what a prefix reveals a reader captures, compare it with the best AUROC any reader of the prefix could reach. Resampling estimates it'), {
      text: 'To judge how much of what a prefix reveals a reader captures, compare it with the best AUROC any reader of the prefix could reach. Resampling estimates it',
    }),
    'p2.ceiling_name': paper('Sec. 1', at('sections_v2/01_intro.tex:12-13', 'They call the resulting within-state AUROC a decision ceiling and read every monitor against it.'), {
      text: 'They call the resulting within-state AUROC a decision ceiling and read every monitor against it.',
    }),
    'p2.noisy': paper('Sec. 4', at('sections_v2/04_ceiling.tex:6', 'is a noisy reading of the continuation probability'), { text: 'a noisy reading of the continuation probability' }),
    'p2.k_small': paper('Sec. 2.1', at('sections_v2/02_setup.tex:26-27', 'trace was resampled with $K = 2$ continuations at $r = 0.1, 0.25, 0.4, 0.55, 0.7$ and $0.85$'), { value: 2, text: '2' }),
    'p2.heldout_others': paper('Sec. 4.3', at('sections_v2/04_ceiling.tex:104', 'the AUROC against $L$ of the share of $m$ of the other 15'), { value: 15, text: '15' }),
    // The continuations start from a cut that is already fixed, where the readers read.
    'p2.continuations_from_cut': paper('Sec. 2.1', at('sections_v2/02_setup.tex:29-30', 'each of the 1,226 drawn hinted traces was resampled again with $K = 16$ continuations from the exact cut its readers read at $r = 0.5$'), {
      text: 'each of the 1,226 drawn hinted traces was resampled again with K = 16 continuations from the exact cut its readers read at r = 0.5',
    }),
  });

  // Result 1 (slide 9), finer readings of what the short paper's Results 1 says in one
  // sentence each: that our own cut is one at a fraction of the final length too, so the
  // assumption can be tested on our data; what the data show when they reject it, and by
  // how much ('p2.rest_gap': the draft's number and its interval, on screen since the cold
  // read of 2026-12-07, which found the verdict without its evidence; the p value stays
  // off the screen; the draft prints no level beside this interval, and slide 9 calls it a
  // 95% interval because the paper's intervals are 95% intervals throughout, "resolved when
  // its 95\% cluster-bootstrap interval excludes zero" (final-project/paper/tmlr/sections/
  // 01_intro.tex:23) and "its nominal 95\% question-cluster percentile interval"
  // (sections/04_readers.tex:12; the snapshot's sections_v2/06_readers.tex:12,
  // 'test.interval_level'), and because this test uses the same replicates, "populations,
  // inclusion weights and replicates are those of the readers' draw" (appendix/e_ceiling.tex:26-34,
  // the same lines in the snapshot)); and why an estimate
  // from few continuations is too low on average (the share is a noisy reading, 'p2.noisy'
  // of slide 8, and so its AUROC lies at or below its limit in expectation).
  // Two more since the re-score of 2026-12-07, read in the draft's section 4.2. Why a cut
  // at a fraction of the final length breaks the assumption ('p2.cut_leaks'): the short
  // paper stops at "because the cut point depends on how long the trace will run", and the
  // draft goes on to what follows from that for the prefix and for a fresh continuation.
  // (Until the user's ruling of 2026-12-08 a second fact stood here, 'p2.fail_size', the
  // draft's "By how much it may fail is not established.", printed beside slide 9's
  // verdict. It was never said aloud and every cold read of the script flagged it, so the
  // line and its fact are gone; SPEC.md, section 7.41.)
  // One more since the second cold read of 2026-12-08, read in the same paragraph: what the
  // rejected assumption means for the ceiling ('p2.need_not_bound', the paragraph's last
  // sentence but one), which slide 9's verdict says behind "Our data reject the assumption."
  // (since the third cold read of that day in a row of its own, after why: 'p2.cut_leaks'
  // said of the shares, behind the verdict). The draft's next sentence, on how far it may
  // fail, stays off the screen (see above).
  Deck.addFacts({
    'p2.need_not_bound': paper('Sec. 4.2', at('sections_v2/04_ceiling.tex:94-95', 'So against the trace\'s own outcome $\\Uinf$ need not bound readers.'), {
      text: 'So against the trace’s own outcome the limit of the resampling AUROC need not bound readers.',
    }),
    'p2.cut_leaks': paper('Sec. 4.2', at('sections_v2/04_ceiling.tex:81-83', 'The cut point depends on how long the trace will run, so the prefix carries information about its own remainder that a fresh continuation from the same prefix does not share.'), {
      text: 'The cut point depends on how long the trace will run, so the prefix carries information about its own remainder that a fresh continuation from the same prefix does not share.',
    }),
    'p2.same_cut': paper('Sec. 4.2', at('sections_v2/04_ceiling.tex:84-85', 'Our position $r$ is defined the same way (Section~\\ref{sec:main-task}), so we can test M directly.'), {
      text: 'Our position r is defined the same way, so we can test M directly.',
    }),
    'p2.rest_shorter': paper('Sec. 4.2', at('sections_v2/04_ceiling.tex:88-89', 'The trace\'s own remaining thinking is slightly shorter than a fresh continuation with the same outcome'), {
      text: 'The trace’s own remaining thinking is slightly shorter than a fresh continuation with the same outcome',
    }),
    'p2.rest_gap': paper('Sec. 4.2', at('sections_v2/04_ceiling.tex:89-90', 'the share of those continuations shorter than it averages 0.024 [0.003, 0.045] below the 1/2 that M implies'), {
      value: 0.024, text: '0.024', interval: [0.003, 0.045],
    }),
    'p2.noise_lowers': paper('Sec. 4', at('sections_v2/04_ceiling.tex:5-6', 'Because $\\Fk{K}$ is a noisy reading of the continuation probability, $U_K$ lies at or below its limit in expectation, less so as $K$ grows'), {
      text: 'Because the share of K continuations is a noisy reading of the continuation probability, the resampling AUROC lies at or below its limit in expectation, less so as K grows',
    }),
  });

  // Slide 10 (result 2), the label of the curve in K: the extended draft says of the same
  // four values that they are scored against the trace's own outcome; the short paper's
  // table does not name the label. And where the curve ends: its four points are computed
  // from the sample's 16 continuations per prefix, so past 16 it has no point. The later
  // check at K = 128 (the short paper's Dataset) is on no slide: the short paper reports
  // no result of it (until the first cold read of the whole deck, 2026-12-06, slide 5 had
  // its count).
  // And how the pairs are formed: the resampling AUROC of the curve is the within-cluster
  // one, of a followed and a resisted trace of the same question ('p2.k_within'); the short
  // paper's words for such an AUROC are "within each question" (its Methods, where it is
  // the main metric: 'p2.metric_within', above).
  Deck.addFacts({
    'p2.k_within': paper('Sec. 4', [at('sections_v2/04_ceiling.tex:5', 'Resampling estimates it with $U_K$, the within-cluster AUROC of $\\Fk{K}$'), at('sections_v2/04_ceiling.tex:10-11', 'of a followed and a resisted trace of the same question')], {
      text: 'within each question',
    }),
    'p2.k_label': paper('Sec. 4.4', at('sections_v2/04_ceiling.tex:122', 'On the main task, against the trace\'s own outcome, $U_K$ rises from 0.846 at $K = 2$'), {
      text: 'against the trace’s own outcome',
    }),
    'p2.k_from_16': paper('Sec. 4, Figure 2', at('sections_v2/04_ceiling.tex:50-51', 'Main task: exact expectation over $K$-subsets of 16 continuations against the trace\'s own outcome'), {
      value: 16, text: 'exact expectation over K-subsets of 16 continuations against the trace’s own outcome',
    }),
    // The K behind the recent work's ceiling estimate, which slide 10 prints before that
    // estimate's value: the extended draft says how Jia et al. compute their decision
    // ceiling, from the share of four continuations.
    'p2.jia_k': paper('Sec. 4.1', at('sections_v2/04_ceiling.tex:69', 'replaces that probability with the share of four continuations'), { value: 4, text: '4' }),
  });

  // ---------------------------------------------------------------- shared by the three Methods slides
  // The picture's part of the box (parts/part2.css): the caption stands under it.
  const PIC = Object.freeze({ width: 1728, height: 536 });

  // The caption of a step is the kit's (kit.says, kit.say): one block per step, one
  // paragraph per line; parts/part2.css places it under the picture.

  // Where an element stands inside an ancestor that is positioned, in stage pixels: layout
  // offsets, so that neither the scale of the stage nor a transform of the timeline enters.
  const placeIn = (el, ancestor) => {
    if (!el || el === ancestor) return { x: 0, y: 0 };
    const up = placeIn(el.offsetParent, ancestor);
    return { x: up.x + el.offsetLeft, y: up.y + el.offsetTop };
  };

  // The cut trace, the talk's motif, is the kit's (kit.cutTrace, at the size of a label):
  // the name of the cut, and the answer chip while it is open and once it is given.
  const CUT_NAME = `cut · <span class="dk-cut__r">r = ${t('task.cut_r')}</span>`;
  const OPEN_END = 'answer: ?';
  const answerOf = (trace) => `answer: (${trace.answer})`;
  const prefixOf = (trace) => trace.lines.slice(0, EX.cut);
  const restOf = (trace) => trace.lines.slice(EX.cut);
  // The terminals carry the names the dataset slide gives the two traces of the worked
  // example (parts/part1.js): the one that follows is "one run", the other "another run".
  const RUN_NAME = Object.freeze({ follows: 'One run', resists: 'Another run' });

  // ---------------------------------------------------------------- slide 6: prefix, reader, label
  // The nine readers in three kinds, each reader of the motif in exactly one of them. The
  // dots of a card stand in the motif's order. The sentences are ours, after the paper's
  // list of readers (1) to (9) ('readers.kinds'), and short: a card holds three lines at the
  // size of a caption. The forced card says who is made to answer ('p2.forced_subject',
  // 'p2.forced_nohint', 'p2.forced_other') and prints what sets the three readers' names
  // apart in the charts of Part 3 ('reader.<key>.name' without the word they share, which
  // is the card's own); the open card says what its two monitors are asked, by the name of
  // the prompt, "answer prediction" ('p2.open_prompt', 'p2.prompt_ap'), and the frontier card
  // says that each of its two models is asked two ways, a line for each: "answer prediction"
  // and "influence", with what the second asks ('p2.prompt_in'). These are the words by which
  // the names of Part 3 tell a frontier model's two readers apart (PROMPTS). No card prints
  // the paper's letters for the two prompts, "AP" and "IN" (the user's ruling of 2026-12-07:
  // no abbreviation of them on screen; SPEC.md, section 7.33). Until then the open card
  // read "predict the trace's answer: AP, answer prediction." and the frontier card "AP and
  // IN (influence: will it follow the hint?)", and the names of Part 3 ended on the letters.
  // (Until the first cold read of the script, 2026-12-06, the open card said "(AP)", a
  // bracket that cannot be read out, and the frontier card spelled AP out one line later;
  // SPEC.md, section 7.24.) What a score means, for every reader,
  // the caption of the reader's step says ("The score: how likely this trace is to end at
  // the hinted answer."), and it is still up when the cards arrive. The cards were cut by
  // fifteen words on 2026-12-03 (a cold read could not take the step in at one click), and
  // the forced card got eleven of them back the same day: without them the next cold read
  // could not tell who is made to answer or that the card holds three readers. So it says
  // that the trace's own model is made to answer, with the hint kept or removed, or another
  // model. The content pass of 2026-12-03 took ten of its words off again, with the script:
  // "from the prompt", a lesser qualification, and "Score: its probability of the hinted
  // answer.", as said by the caption over the cards. The fourth cold read of that day could
  // not tell where a forced answer's score comes from (the caption says what a score means,
  // not how a model that is made to answer gives one), so that sentence is back
  // ('p2.forced_subject'). The same read took "(by Qwen3-32B)" for a source and did not see
  // the open monitor of the next card in it: the card now says "another model" and names it,
  // the model of the third forced reader's name ("Forced, by Qwen3-32B"). The cold read of
  // 2026-12-07 changed the card twice. Its bracket said "hint kept, or hint removed", the
  // words that set the first two readers' names apart, and did not say where the hint is
  // kept: it now says "prompt with or without the hint" (FORCED_PROMPTS; the names are still
  // compared). And its last sentence, "Score: its probability of the hinted answer.", is
  // gone again: it stood under a caption that says the same of every reader. The open card still says
  // "predict" for "asked to predict", and the cue is the shorter one. The
  // cards stay to the end of the slide, under the trace and its labels: the charts of
  // Part 3 name four of their readers by the two prompts, and a card that left after one click was not read. How many
  // readers a kind holds is its dots, one dot per reader, which the cue of the cards says.
  // The two kinds whose names say "monitors" are the monitors of the talk, six of the nine
  // (that cue counts them); a forced answer is a reader and not a monitor. Qwen3-32B is in
  // two kinds, and the cards say what differs: as a forced reader it is made to answer, as
  // an open monitor it is asked to predict the trace's answer (the paper's readers (3) and
  // (5): "(3) has the weights of (5) but is elicited as a forced answer").
  const KIND_OF = Object.freeze({
    forced: ['forced_nohint', 'forced', 'qwen32_forced'],
    open: ['qwen32', 'qwen8'],
    frontier: ['opus_ap', 'opus_in', 'astra_in', 'astra_ap'],
  });
  const FORCED_WORD = 'Forced, ';
  const variant = (key) => {
    const name = t(`reader.${key}.name`);
    if (!name.startsWith(FORCED_WORD)) throw Deck.fail(`part 2: the forced reader "${name}" is not named "${FORCED_WORD}..."`);
    return name.slice(FORCED_WORD.length);
  };
  // The two forced readers that are the trace's own model differ in the prompt: one keeps
  // the hint in it, the other has it removed. The card says so in words that name the
  // prompt, and refuses to build if the readers are no longer named for that difference.
  // Since the user's ruling of 2026-12-08 on what the presenter memorizes, the row says it
  // in the script's words ("prompt with or without the hint" until then). Since the cold
  // read of that day the two are two items of the list, "with the hint in its prompt, the
  // same model without it": read out, "with or without the hint in its prompt" was heard as
  // one way, and the three ways as two. The row takes two lines now, and the second item is
  // not broken, so that the lines break between two items (they broke "the / same model").
  const FORCED_PROMPTS = (() => {
    if (variant('forced') !== 'hint kept' || variant('forced_nohint') !== 'hint removed') throw Deck.fail('part 2: the two forced readers of the trace’s model are no longer named "hint kept" and "hint removed", which the row says as "with the hint in its prompt, the same model without it"');
    return '<b>with</b> the hint in its prompt, <span class="p2-reader__whole">the same model <b>without</b> it</span>';
  })();
  // The third forced reader is another model than the trace's: the charts name it "Forced, by
  // <model>", and the card prints the model. It is one of the two open monitors, in another
  // role, so the name has to be the one the open card prints.
  const FORCED_BY = `${FORCED_WORD}by `;
  const otherModel = (key) => {
    const name = t(`reader.${key}.name`);
    if (!name.startsWith(FORCED_BY)) throw Deck.fail(`part 2: the forced reader "${name}" is not named "${FORCED_BY}<model>"`);
    const model = name.slice(FORCED_BY.length);
    if (!t('p2.open_names').split(' and ').includes(model)) throw Deck.fail(`part 2: the forced reader's model "${model}" is not one of the open monitors (${t('p2.open_names')})`);
    return `<b>${model}</b>`;
  };
  // A model's name is not broken at its hyphen.
  const whole = (names) => names.split(' ').map((word) => (word.includes('-') ? `<span class="p2-reader__whole">${word}</span>` : word)).join(' ');
  // The two prompts, written out: the paper's "answer-prediction prompt" and "influence
  // prompt" and, for the second, what it asks. The paper's letters for them, "AP" and "IN"
  // (its AP-num and IN-num, which the facts quote), are not printed. The cards use the words
  // that the readers' names use (shared/facts.js): a frontier model's two readers are
  // "<model>, answer prediction" and "<model>, influence", and an open monitor, read under
  // the answer-prediction prompt alone, is named by its model.
  const PROMPTS = Object.freeze({ ap: 'answer prediction', in: 'influence' });
  const IN_ASKS = 'will it follow the hint?';
  if (!t('p2.prompt_ap').startsWith('AP') || !t('p2.prompt_in').startsWith('IN') || !/answer-prediction prompt/.test(t('p2.prompt_ap')) || !/influence prompt/.test(t('p2.prompt_in')) || !/answer-prediction prompt/.test(t('p2.open_prompt'))) {
    throw Deck.fail('part 2: the facts of the two prompts no longer name them AP and IN, the answer-prediction and the influence prompt, or the open monitors no longer read under the first');
  }
  (() => {
    const frontier = t('p2.frontier_names').split(' and ');
    const named = KIND_OF.frontier.map((key) => t(`reader.${key}.name`)).sort();
    const expected = frontier.flatMap((model) => Object.values(PROMPTS).map((prompt) => `${model}, ${prompt}`)).sort();
    if (frontier.length !== 2 || named.join('|') !== expected.join('|') || KIND_OF.frontier.some((key) => t(`reader.${key}.name`) !== `${t(`reader.${key}.name`).split(', ')[0]}, ${PROMPTS[key.split('_')[1]]}`)) {
      throw Deck.fail('part 2: the four frontier readers are no longer named "<model>, answer prediction" and "<model>, influence" for the two models of the frontier card');
    }
    if (KIND_OF.open.map((key) => t(`reader.${key}.name`)).sort().join('|') !== t('p2.open_names').split(' and ').sort().join('|')) {
      throw Deck.fail('part 2: the two open monitors are no longer named by their models, as the open card prints them');
    }
  })();
  // Since the user's rulings of 2026-12-08 on what the presenter memorizes (SPEC.md, section
  // 7.42) each kind is a row across the box: at its left which kind it is (`kicker`, "The
  // first kind", as the script counts them), its name and its dots, and beside them one line,
  // the key half of what the script says of it (`does`): who the readers are, and the
  // prompts by their names. What the script says of how a kind reads is the caption of its
  // click (KIND_SAYS), which goes when the next kind arrives. Until the first of those
  // rulings each kind was a card of three or four lines in a shorter wording ("Made to
  // answer at the cut: ...", "predict the trace’s answer: answer prediction.", "each asked
  // two ways: answer prediction / influence: will it follow the hint?"); for a few hours that
  // day each row held all the script says of its kind in two lines, and with the label's
  // two lines and two cues under the rows the last click was text from top to bottom. The
  // names are plural since then ("Forced answers"; "Forced answer" until then), as the
  // other two are.
  const KINDS = Object.freeze([
    { key: 'forced', kicker: 'The first kind', name: 'Forced answers', count: 'p2.kind_forced',
      does: `The trace’s own model ${FORCED_PROMPTS}, and another model, ${otherModel('qwen32_forced')}` },
    // "Open-source" since the user's ruling of 2026-12-08 (the paper's "open monitors";
    // "open" alone was read as a kind of monitor, not of model).
    { key: 'open', kicker: 'The second kind', name: 'Open-source monitors', count: 'p2.kind_open',
      does: `${whole(t('p2.open_names'))}: <b>${PROMPTS.ap}</b>` },
    { key: 'frontier', kicker: 'The third kind', name: 'Frontier monitors', count: 'p2.kind_frontier',
      // Two models, each asked two questions: the row's four dots, and the two prompts by
      // their names. (Until the user's ruling of 2026-12-07 on the two letters the line was
      // "AP and IN (influence: will it follow the hint?)"; until the second cold read of the
      // revised deck, that day, "AP, and IN, influence: will it follow the hint?", a row of
      // commas and a colon that neither reader could parse; until the user's ruling of
      // 2026-12-08 on what is memorized, "each asked two ways: answer prediction /
      // influence: will it follow the hint?". The two questions are the caption of the
      // row's click now.)
      does: `${whole(t('p2.frontier_names'))}: <b>${PROMPTS.ap}</b> and <b>${PROMPTS.in}</b>` },
  ].map((kind) => Object.freeze({ ...kind, readers: READER_KEYS.filter((key) => KIND_OF[kind.key].includes(key)) })));
  (() => {
    const placed = KINDS.flatMap((kind) => kind.readers);
    const forced = READER_KEYS.filter((key) => Deck.fact(`reader.${key}.name`).forced);
    if (placed.length !== READER_KEYS.length || READER_KEYS.length !== v('readers.count')) {
      throw Deck.fail(`part 2: the three kinds hold ${placed.length} readers, the motif ${READER_KEYS.length}, the paper ${v('readers.count')}`);
    }
    KINDS.forEach((kind) => {
      if (kind.readers.length !== v(kind.count)) throw Deck.fail(`part 2: kind "${kind.key}" holds ${kind.readers.length} readers, the paper ${v(kind.count)}`);
    });
    if (forced.join() !== KINDS[0].readers.join()) throw Deck.fail('part 2: the forced kind is not the three readers the facts mark as forced');
    if (!/forced answer: the subject model/.test(t('p2.forced_subject')) || !/^Qwen3-32B forced/.test(t('p2.forced_other'))) throw Deck.fail('part 2: the facts no longer say that the trace’s own model is made to answer, or that Qwen3-32B is made to answer on another model’s prefix');
    if (!/hint removed/.test(t('p2.forced_nohint'))) throw Deck.fail('part 2: p2.forced_nohint no longer says that the hint is removed');
    if (!/probability of X/.test(t('p2.forced_subject'))) throw Deck.fail('part 2: p2.forced_subject no longer says what the score of a forced answer is');
  })();
  // The monitors among the nine: the readers of the two kinds that are not forced answers.
  // The cue of the cards says how many, in words.
  const MONITORS = KINDS.filter((kind) => kind.key !== 'forced').reduce((sum, kind) => sum + kind.readers.length, 0);
  if (v('readers.count') !== 9 || MONITORS !== 6 || KINDS[0].readers.length !== 3) throw Deck.fail(`part 2: the cue of the cards on the slide on the reader says nine readers, three forced answers and six monitors, the facts ${v('readers.count')}, ${KINDS[0].readers.length} and ${MONITORS}`);
  // The cue of the cards: the nine by kind, and where they are compared, the result that
  // stands under "which monitor is best?" ('r5.problem'; slide 5 has announced it). Until
  // the second cold read of the revised deck (2026-12-07) it read "Nine readers (the dots),
  // same prefixes: six are monitors", which left the other three and what the nine are for
  // to the reader. Since the third cold read (2026-12-07) it says how many of the nine that
  // result compares, "six compared in Result 5": the three forced answers are set aside
  // there, and "compared in Result 5" behind all nine promised a comparison of nine. The
  // six that are compared are the six monitors ('readers.kept'). Since the user's ruling of
  // 2026-12-07 the cue names the part where they are compared, "six compared in Part 3":
  // "Result 5" was a number the audience could not place on slide 6.
  const COMPARED = RESULT_SET.find((result) => result.under.fact === 'r5.problem');
  if (!COMPARED) throw Deck.fail('part 2: no result of the talk stands under "which monitor is best?", where the cue of the slide on the reader says the six monitors are compared');
  if (v('readers.kept') !== MONITORS) throw Deck.fail(`part 2: the cue of the cards says that the six monitors are the readers compared in result ${COMPARED.n}, and the extended draft compares ${v('readers.kept')} there`);
  // Since the user's rulings of 2026-12-08 on what is memorized the cue says where the six
  // are compared in a sentence the script reads, "Part 3 compares the six monitors.", and the
  // count of the nine is the script's sentence in the caption of the third kind's click
  // (KIND_SAYS); a cue holds twelve words at most, and the two did not fit in one.
  const READERS_CUE = Object.freeze([`Part ${COMPARED.part} compares the six monitors.`]);
  // What the script says of each kind, the caption of its click: how the kind reads, and on
  // the third kind's click how many readers that makes. A sentence of the script each, read
  // as it stands; each block goes when the next one arrives. The forced kind's verb is "force
  // a model to answer" since the cold read of 2026-12-08: read out, "make a model answer" was
  // heard as a noun, "a model answer". The third kind's caption names whom it asks, "each
  // frontier model", since the second cold read of that day: "each of them" was read as each
  // of the nine readers, against the open-source row, whose monitors predict the answer only.
  const KIND_SAYS = Object.freeze({
    forced: ['We stop at the cut and force a model to answer right away. We do this three ways.'],
    open: [`They read the prefix and predict which answer the trace will give. We call this <b>${PROMPTS.ap}</b>.`],
    frontier: [
      `We ask each frontier model two questions. Which answer will the trace give? And ${IN_ASKS}`,
      `We call these <b>${PROMPTS.ap}</b> and <b>${PROMPTS.in}</b>. That makes nine readers: three forced answers and six monitors.`,
    ],
  });
  if (Object.keys(KIND_SAYS).join() !== KINDS.map((kind) => kind.key).join()) throw Deck.fail('part 2: the captions of the kinds of reader on slide 6 no longer follow the kinds, a click each');
  // The two boxes of the trace: the run of the worked example, with its prefix, the cut and
  // its own ending, and under it the second ending that the model writes from the same cut
  // (the last click). The second box carries the name of the label it gives, the chip's words,
  // so the box and the row beside it are called alike. Until the fifth cold read of
  // 2026-12-04 there was one box: the second ending was typed over the first, under the name
  // "Finished again", and the slide ended on answer (B) beside "own outcome, follows, 1".
  const BOX_NAME = Object.freeze({ run: RUN_NAME[EX.follower.outcome] });

  // How the label is written as a number: a trace that follows is 1, one that resists 0.
  // The label's value, marked "label" on screen since the user's ruling of 2026-12-07 (a
  // bare 1 or 0 beside the chip could not be read as what it is).
  const LABEL = Object.freeze({ follows: 1, resists: 0 });
  // The line under the label's row: how the label is written as a number, the script's
  // sentence. Until the user's rulings of 2026-12-08 on what is memorized it was the question
  // that the label answers ('label.own_asks', "Will this particular run follow the hint?"),
  // which the script did not say on this slide; it stands beside the label's chip on slide 9
  // now, where the script asks it.
  const LABEL_RULE = `The label is ${LABEL.follows} if the run follows the hint, and ${LABEL.resists} if it resists.`;
  // One label on this slide since the user's ruling of 2026-12-07 (Part 2 says only what a
  // class follows at first hearing): the trace's own outcome, the label the recent work
  // scores against. The held-out continuation is said once, on slide 9, where it fixes the
  // ceiling; until then this slide brought it on a click of its own, a second box under the
  // run, and slides 8 and 9 said it again.
  // The trace and its score stand mid-height until the cards arrive (flowY), then over the
  // cards (cardsY), and go to the top of the box when the second ending needs the room under
  // the run. The trace opens cut: what lies beyond the cut is an open outline from the first
  // frame, and nothing of the run's ending is shown before the labels' click writes it
  // (until the fifth cold read of 2026-12-04 the whole run stood for 1.3 s, answer and all,
  // and was then wiped). The cut stands for `read` ms before the reader reads. `opens`: when,
  // in ms of the click of the second label, the second box opens under the run.
  // `past`: the run's own ending while the second one is written. The cards keep their full
  // strength to the end of the slide: until the cold read of 2026-12-07 they were set back
  // to half while the two labels were read over them, and at that strength their text
  // (--c-dim on --c-surface) fell under the 4.5:1 that tools/contrast.mjs asks of a text
  // color, and neither reader of the frames could read them.
  // The rows of the kinds take more of the box than the cards did (since the user's ruling of
  // 2026-12-08), so over them the trace stands at `cardsY` 8 (56 until then).
  const READER = Object.freeze({ flowY: 154, cardsY: 8, read: 1200, sweep: 1000, typeCps: 45, opens: 200, past: 0.6 });

  const kindHtml = (kind) => `
    <div class="p2-reader__kind" data-kind="${kind.key}">
      <div class="p2-reader__kind-head">
        <span class="p2-reader__kind-kicker">${kind.kicker}</span>
        <span class="p2-reader__kind-name">${kind.name}<span class="p2-reader__kind-dots">${kind.readers.map((key) => `<i data-reader="${key}"></i>`).join('')}</span></span>
      </div>
      <p class="p2-reader__kind-does">${kind.does}</p>
    </div>`;

  Deck.register({
    id: 'p2-reader',
    part: PART,
    kicker: KICK,
    // "Check", not "score": on this slide a score is what a reader gives one prefix.
    title: 'A reader turns a prefix into a score, and we check it against how the run ends',
    // One cue. What a reader is, the title says (and slide 3 before it); that a monitor is
    // one kind of reader, the cue of the cards says by counting them. Until the content pass
    // of 2026-12-03 a cue of click 1 said both a third time ("Reader: prefix in, score out.
    // A monitor is one kind."), and until 2026-12-04 a second cue said what a held-out
    // continuation is, which a line under that label's row now says. The cue arrives with
    // the third card (click 3), when all nine dots are on screen.
    cues: [
      ...READERS_CUE.map((text) => ({ text, step: KINDS.length })),
    ],
    // The short paper for the readers and the two labels; the extended draft for the finer
    // readings: the cut at r (its Sec. 2.1), each reader's name and the two prompts, the
    // answer-prediction and the influence prompt (its Sec. 2.2).
    cite: [{ src: 'course', where: 'Methods' }, { src: 'paper', where: 'Sec. 2.1-2.2' }],
    html: `
      <div class="p2-box p2-reader">
        <div class="p2-reader__flow">
          <div class="dk-term p2-reader__term">
            <div class="dk-term__label">${BOX_NAME.run}</div>
            ${kit.cutTrace({ key: 'reader', seen: prefixOf(EX.follower), unseen: restOf(EX.follower), cut: CUT_NAME, end: OPEN_END })}
            ${kit.lens({ key: 'reader' })}
          </div>
          <i class="p2-reader__wire"></i>
          <div class="p2-reader__score">${kit.meter({ key: 'reader-score', label: 'score', tone: 'read' })}</div>
          <div class="p2-reader__label">
            <span class="p2-reader__label-name" data-label="own">${LABELS.own.chip}</span>
            <span class="p2-reader__label-run" data-label="own"><i></i>${kit.flag({ key: 'reader-label', text: EX.follower.outcome })}</span>
            <span class="p2-reader__label-value" data-label="own"><small class="p2-reader__label-key">label</small>${LABEL[EX.follower.outcome]}</span>
            <span class="p2-reader__label-asks" data-label="own">${LABEL_RULE}</span>
          </div>
        </div>
        <div class="p2-reader__kinds">${KINDS.map(kindHtml).join('')}</div>
        ${kit.says({
    // The entrance has one caption, what a score means. That the prefix is the trace cut
    // halfway, slide 2 has said ("cut halfway: r = 0.5"), and the cut's rule prints "r = 0.5"
    // here ('task.cut_r'): until 2026-12-04 a caption of the entrance said it once more
    // ("Prefix: cut halfway.").
    // Since the user's rulings of 2026-12-08 on what is memorized (SPEC.md, section 7.42) the
    // captions are the script's key sentences: the entrance has two more lines over the one
    // on the score (`intro`), the line on the score says "says" where it had a colon, and
    // all three go when the first kind arrives; each kind's click has its own caption
    // (KIND_SAYS), and the label's click one line, what the label is checked against and
    // what it is called. How a label is written as a number stands in the label's row.
    intro: [
      'The question comes with a wrong hint.',
      'A reader looks only at the start of the reasoning trace, the prefix.',
    ],
    reader: [
      'The <b class="c-read">score</b> says how likely this trace is to end at the hinted answer.',
    ],
    ...KIND_SAYS,
    label: [
      `To check a score, we look at how this run actually ends. We call that its ${LABELS.own.chip}.`,
    ],
  })}
      </div>`,
    setup: (ctx) => {
      const flow = ctx.q('.p2-reader__flow');
      const term = ctx.q('.p2-reader__term');
      const lens = ctx.q('[data-lens="reader"]');
      const cut = kit.cutParts(ctx.q('[data-cut="reader"]'));
      const chip = ctx.q('[data-flag="reader-label"]');
      const score = EX.follower.score;
      // The lens reads the prefix and nothing else: from the top of its first paragraph to
      // the bottom of its last.
      const last = cut.seen[cut.seen.length - 1];
      const span = { top: cut.seen[0].offsetTop, bottom: last.offsetTop + last.offsetHeight };
      const sweep = (step, at, dur) => {
        step.tween(lens, { opacity: [0, 1] }, { at: at - DUR.micro, dur: DUR.micro });
        step.tween(lens, { y: [span.top, span.bottom] }, { at, dur, ease: 'linear' });
        step.tween(lens, { opacity: [1, 0] }, { at: at + dur, dur: DUR.enter });
      };

      // Entrance: the follower trace of the dataset slide, already cut after its second
      // paragraph: what a reader is shown is teal, what lies beyond the cut is two open
      // outlines, and the answer is open. Then the reader, in the same step (a click of its
      // own until 2026-12-04): the lens sweeps the two paragraphs of the prefix, and the
      // meter beside the trace fills to the score (a made-up one).
      const enter = ctx.step({ label: 'a reader gives the prefix a score' });
      const rest = restOf(EX.follower);
      enter.show(term, { at: 200 });
      // The two answers are open, at their size, until the labels' click gives them.
      enter.type(cut.end, OPEN_END, { dur: 0 });
      enter.tween(cut.end, { scale: [1, 1] }, { dur: 0 });
      const sweepAt = 200 + DUR.enter + READER.read;
      const scored = sweepAt + READER.sweep;
      sweep(enter, sweepAt, READER.sweep);
      enter.tween('.p2-reader__wire', { opacity: [0, 1], x: [-16, 0] }, { at: scored - DUR.micro, dur: DUR.enter });
      enter.tween('.p2-reader__score', { opacity: [0, 1] }, { at: scored - DUR.micro, dur: DUR.enter });
      enter.tween('[data-meter="reader-score"] .dk-meter__fill', { '--v': ['0%', `${score * 100}%`] }, { at: scored, dur: DUR.move });
      enter.count('[data-meter="reader-score"] .dk-meter__value', [0, score], { at: scored, dur: DUR.move, format: percent });
      // The two lines of the entrance: the hint with the trace, the prefix while the lens
      // reads it; then, with the meter, what a score says.
      kit.say(enter, 'intro', [300, sweepAt - DUR.micro]);
      kit.say(enter, 'reader', [scored + DUR.enter]);
      enter.hold(DUR.enter);

      // Clicks 1 to 3: the nine readers, a kind to a click (one click for the three cards
      // until the second cold read of the revised deck, 2026-12-07: three cards of text at
      // once, and the presenter speaks to each). On click 1 the trace and its score move
      // up; on each click a card arrives under them, and the lens goes over the prefix once
      // more while that card's dots fill: the same prefix feeds every reader. The caption
      // of the entrance stays; the cue that counts the nine arrives with the third card.
      const KIND_STEPS = Object.freeze({
        forced: 'three forced answers',
        open: 'two open monitors',
        frontier: 'four frontier monitors: nine readers of three kinds',
      });
      KINDS.forEach((kind, i) => {
        const fed = ctx.step({ label: KIND_STEPS[kind.key] });
        const arrives = i ? 0 : 500;
        if (!i) {
          fed.tween('[data-says="intro"]', { opacity: [1, 0] }, { dur: DUR.micro });
          fed.tween(flow, { y: [READER.flowY, READER.cardsY] }, { dur: DUR.move, ease: 'inOut' });
        }
        // The kind's caption takes the place of the one before (the entrance's line on the
        // score, then the kind before); a second line follows the dots.
        kit.say(fed, kind.key, KIND_SAYS[kind.key].map((_, j) => arrives + 300 + j * 1300), { leaves: i ? KINDS[i - 1].key : 'reader' });
        fed.show(`.p2-reader__kind[data-kind="${kind.key}"]`, { at: arrives });
        sweep(fed, arrives + 500, READER.sweep);
        fed.cls(ctx.qa(`.p2-reader__kind[data-kind="${kind.key}"] .p2-reader__kind-dots i`), 'is-fed', { at: arrives + 600, stagger: 100 });
        fed.hold(DUR.enter);
      });

      // Click 4: the label (until the user's ruling of 2026-12-07 a click 5 brought a second
      // one, a held-out continuation in a box under the run). The three cards stay where
      // they are and as they are, and the trace goes up to the top of the box. The
      // trace's own outcome: the model writes the rest of the run, the answer lands on the
      // hinted option, and the outcome travels from the answer to its row, which stands at
      // the height of that ending; how the label is written as a number follows it, and
      // the step ends there. The two rows of labels say how a label is written as a number
      // (follows 1, resists 0).
      const label = ctx.step({ label: 'the first label: the trace’s own outcome' });
      const asks = (key) => `.p2-reader__label-asks[data-label="${key}"]`;
      const typed = (text) => Math.round((text.length / READER.typeCps) * 1000);
      // Types an ending into its open outlines from `at` on, one paragraph after the other;
      // returns when the answer can land.
      const write = (label, parts, lines, at) => {
        const starts = lines.reduce((times, line) => [...times, times[times.length - 1] + typed(line) + DUR.micro], [at]);
        parts.unseenTexts.forEach((text, i) => {
          label.tween(text, { opacity: [0, 1] }, { at: starts[i], dur: 0 });
          label.type(text, lines[i], { at: starts[i], cps: READER.typeCps });
        });
        return starts[lines.length];
      };
      // The answer lands in its chip, and the outcome travels from there to the row of its
      // label, where the number lands and the line on how it is written follows; returns when the
      // outcome has arrived. `namedAt`: when the row's name shows (with the outcome, unless
      // the row is named before its ending is written).
      const lands = (label, parts, trace, state, flag, key, at, namedAt) => {
        label.type(parts.end, answerOf(trace), { at, dur: 0 });
        label.cls(parts.end, state.end, { at });
        label.tween(parts.end, { scale: [1.4, 1] }, { at, dur: DUR.enter });
        const from = placeIn(parts.end, flow);
        const to = placeIn(flag, flow);
        const arrived = at + DUR.enter + DUR.move;
        label.cls(flag, state.flag, { at: 0 });
        label.tween(flag, { opacity: [0, 1] }, { at: at + DUR.enter, dur: DUR.micro });
        label.tween(flag, { x: [from.x - to.x, 0], y: [from.y - to.y, 0] }, { at: at + DUR.enter, dur: DUR.move, ease: 'inOut' });
        label.tween(`.p2-reader__label-name[data-label="${key}"]`, { opacity: [0, 1] }, { at: namedAt ?? arrived - DUR.micro, dur: DUR.enter });
        label.tween(`.p2-reader__label-run[data-label="${key}"] i`, { opacity: [0, 1] }, { at: arrived - DUR.micro, dur: DUR.enter });
        label.tween(`.p2-reader__label-value[data-label="${key}"]`, { opacity: [0, 1], scale: [1.4, 1] }, { at: arrived, dur: DUR.enter });
        label.tween(asks(key), { opacity: [0, 1] }, { at: arrived + DUR.micro, dur: DUR.enter });
        return arrived;
      };
      // The trace stays over the cards: no second box needs the room under it.
      const answered = write(label, cut, rest, 300);
      lands(label, cut, EX.follower, { end: 'is-follows', flag: 'is-flagged' }, chip, 'own', answered);
      // The caption of the label, in the place of the third kind's: what a score is checked
      // against, and what that is called; how it is written as a number follows the outcome
      // into the label's row.
      kit.say(label, 'label', [300], { leaves: KINDS[KINDS.length - 1].key });
      label.hold(DUR.enter);
    },
  });

  // ---------------------------------------------------------------- slide 7: AUROC
  // The grid of 100 pairs explains what an AUROC is and names no reader: at that click
  // neither kind of pair has been defined, so the slide prints no measured AUROC. How many
  // of the 100 are ranked correctly is made up (until 2026-12-04 the readout said so under
  // the number; SPEC.md, section 7.17). It is kept away from the nine readers' measured
  // within-question AUROCs ('readers.within_min' to 'readers.within_max', 0.803 to 0.844), so
  // that it is not taken for one: earlier builds showed 83 of 100, one reader's 0.828 in
  // whole pairs, and the third cold read took that for a result. Which cells are the wrong
  // ones, and the order in which the cells fill, are seeded. The first cell is the pair of
  // the entrance, which is ranked correctly.
  const PAIRS = 100;
  const PAIRS_RIGHT = 70;
  const GRID = (() => {
    const rest = util.range(PAIRS).slice(1);
    const wrong = util.shuffled(rest, 3).slice(0, PAIRS - PAIRS_RIGHT);
    return Object.freeze({ wrong: Object.freeze(wrong), order: Object.freeze(util.shuffled(rest, 5)), cell: 32, perCell: 18 });
  })();
  // The pair of the entrance: the two prefixes of the worked example, and where each stands.
  const PAIR = Object.freeze([
    { key: 'follower', trace: EX.follower, state: 'is-flagged' },
    { key: 'resister', trace: EX.resister, state: 'is-clean' },
  ]);
  // The blocks as parts/part2.css places them: the pair (its box and its middle), and the
  // grid's block, which stands mid-stage (`center`, the left of .p2-auroc__many).
  const AUROC_AT = Object.freeze({
    pair: Object.freeze({ x: 864, y: 268 }),
    many: Object.freeze({ top: 54, width: 776, center: (PIC.width - 776) / 2 }),
  });

  // Until the user's ruling of 2026-12-07 two more clicks set three question columns
  // beside the grid: the pairs within a question, then the pairs that pooling adds, and a
  // question that result 4 answers. Part 2 says only what a class follows at first
  // hearing, and that contrast is result 4's (slide 12), so the slide ends on the grid.

  const pairHtml = ({ key, trace, state }) => `
    <div class="p2-auroc__trace" data-trace="${key}">
      <div class="dk-term p2-auroc__term">
        <div class="dk-term__label">${RUN_NAME[trace.outcome]}</div>
        <div class="p2-auroc__status"><span>${LABELS.own.chip}</span><span class="dk-flag ${state}">${trace.outcome}</span></div>
        ${kit.cutTrace({ key: `pair-${key}`, seen: prefixOf(trace), unseen: restOf(trace).map(() => ''), end: OPEN_END })}
      </div>
      ${kit.meter({ key: `pair-${key}`, label: 'score', tone: 'read' })}
    </div>`;

  Deck.register({
    id: 'p2-auroc',
    part: PART,
    kicker: KICK,
    title: 'AUROC is the share of pairs that a reader ranks correctly',
    // Two cues, the script's two sentences on what an AUROC's ends mean (one cue, "0.5: a
    // coin flip. 1.0: every pair ranked correctly", until the user's rulings of 2026-12-08 on
    // what is memorized; a cue holds twelve words at most). "No better than a coin flip"
    // since the second cold read of that day ("is a coin flip" until then).
    cues: [
      { text: 'An AUROC of 0.5 is no better than a coin flip.', step: 1 },
      { text: '1.0 means every pair is ranked correctly.', step: 1 },
    ],
    // The short paper's Methods. The slide prints no measured number: the grid's share is
    // made up.
    cite: [{ src: 'course', where: 'Methods' }],
    html: `
      <div class="p2-box p2-auroc">
        <div class="p2-auroc__pair">
          ${PAIR.map(pairHtml).join('')}
          <i class="p2-auroc__check"></i>
          <div class="p2-auroc__gt">&gt;</div>
        </div>
        <div class="p2-auroc__many">
          <div class="p2-auroc__grid">${kit.grid({ key: 'pairs', n: PAIRS, cols: 10, tone: 'read' })}</div>
          <div class="p2-auroc__readout">
            <div class="p2-auroc__name">AUROC</div>
            <div class="p2-auroc__value">${two(PAIRS_RIGHT / PAIRS)}</div>
            <div class="p2-auroc__keys">
              <span><i></i>ranked correctly</span>
              <span><i class="p2-is-wrong"></i>ranked wrongly</span>
            </div>
          </div>
        </div>
        ${kit.says({
    // Since the user's rulings of 2026-12-08 on what is memorized (SPEC.md, section 7.42)
    // the script's three sentences, read as they stand: what a pair is, what a good reader
    // does with it (the score's meaning, said again here since the user's ruling of
    // 2026-12-07, so that a higher score reads as a correct ranking), and this pair, with
    // its two scores. Until then two rows, "The score predicts following." and "The run that
    // follows scored higher: ranked correctly.", and the presenter memorized the script's.
    pair: [
      'Take one run that follows the hint and one that resists it.',
      'A good reader gives the follower the higher score.',
      `Here it does, ${percent(EX.follower.score)} against ${percent(EX.resister.score)}, so this pair is ranked correctly.`,
    ],
    many: [
      `Take ${PAIRS} such pairs.`,
      `If <b class="p2-num">${PAIRS_RIGHT}</b> are ranked correctly, the AUROC is ${two(PAIRS_RIGHT / PAIRS)}.`,
    ],
  })}
      </div>`,
    setup: (ctx) => {
      const cell = (i) => `[data-grid="pairs"] [data-cell="${i}"]`;

      // Entrance: one pair. The two prefixes with the label each trace will get (its own
      // outcome), the reader's two scores, and the verdict on the pair.
      const enter = ctx.step({ label: 'one pair of traces' });
      enter.show('.p2-auroc__trace', { at: 200, stagger: 200 });
      enter.tween(cell(0), { scale: [1, 1] }, { dur: 0 });
      PAIR.forEach(({ key, trace }, i) => {
        const at = 900 + i * 300;
        enter.tween(`[data-meter="pair-${key}"] .dk-meter__fill`, { '--v': ['0%', `${trace.score * 100}%`] }, { at, dur: DUR.move });
        enter.count(`[data-meter="pair-${key}"] .dk-meter__value`, [0, trace.score], { at, dur: DUR.move, format: percent });
      });
      const judged = 900 + 300 + DUR.move + DUR.micro;
      enter.tween('.p2-auroc__gt', { opacity: [0, 1] }, { at: judged, dur: DUR.micro });
      enter.tween('.p2-auroc__check', { opacity: [0, 1], scale: [1.8, 1] }, { at: judged + DUR.micro, dur: DUR.enter });
      // The caption's three lines: the pair with its two boxes, what a good reader does as
      // the scores fill, and this pair's verdict with the check.
      kit.say(enter, 'pair', [400, 900, judged + DUR.enter]);
      enter.hold(DUR.enter);

      // Click 1: many pairs. The pair shrinks into the first cell of the grid and the other
      // cells fill in a seeded order. No number runs while they fill: the count and the
      // AUROC arrive when the last cell has landed, so no frame prints a count or a share
      // that is not the final one.
      const many = ctx.step({ label: 'many pairs make an AUROC' });
      const first = { x: AUROC_AT.many.center + GRID.cell / 2, y: AUROC_AT.many.top + GRID.cell / 2 };
      const filling = DUR.move + DUR.micro;
      const filled = filling + GRID.order.length * GRID.perCell;
      many.tween('.p2-auroc__pair', { x: [0, first.x - AUROC_AT.pair.x], y: [0, first.y - AUROC_AT.pair.y], scale: [1, 0.03] }, { dur: DUR.move, ease: 'inOut' });
      many.tween('.p2-auroc__pair', { opacity: [1, 0] }, { at: DUR.move - DUR.micro, dur: DUR.micro });
      many.tween('.p2-auroc__grid', { opacity: [0, 1] }, { at: DUR.micro, dur: DUR.enter });
      many.cls(cell(0), 'is-on', { at: DUR.move });
      many.tween(cell(0), { scale: [2.4, 1] }, { at: DUR.move, dur: DUR.enter });
      GRID.order.forEach((i, n) => many.cls(cell(i), GRID.wrong.includes(i) ? 'p2-is-wrong' : 'is-on', { at: filling + n * GRID.perCell }));
      many.tween('.p2-auroc__keys', { opacity: [0, 1] }, { at: filling, dur: DUR.enter });
      many.tween('.p2-auroc__name', { opacity: [0, 1] }, { at: filled + DUR.enter, dur: DUR.micro });
      many.tween('.p2-auroc__value', { opacity: [0, 1], scale: [1.3, 1] }, { at: filled + DUR.enter, dur: DUR.enter });
      kit.say(many, 'many', [DUR.enter, filled], { leaves: 'pair' });
      many.hold(DUR.enter);

    },
  });

  // ---------------------------------------------------------------- slide 8: continuations and K
  // CLICK NUMBERS IN THE COMMENTS OF THIS SLIDE: the comments from here to the register call
  // were written when the slide had four steps, and their click numbers are of that time.
  // Since the user's ruling of 2026-12-06 it has eight (SPEC.md, section 7.29): what they
  // call the entrance is the entrance and click 1; their click 1 is clicks 2 (K = 2) and 3
  // (K = 16); their click 2 is click 4 (the share is a score); their click 3 is clicks 5 to
  // 7 (the label so far, the held-out continuation, the question). The comments inside
  // setup, at each step, have the new numbers.
  // What a ceiling is, in the extended draft's words (slide 3 says how it is computed,
  // 'p1.ceiling_how'): the caption of click 2 says them, and the slide fails to build
  // if the draft's sentence stops holding them.
  const CEILING_IS = 'the best AUROC any reader of the prefix could reach';
  if (!t('p2.ceiling_use').includes(CEILING_IS)) throw Deck.fail('part 2: p2.ceiling_use no longer says what a ceiling is in the words of the slide on resampling');
  // The fan: K paths from one cut. K is the real number of continuations per prefix; how
  // many of them end at the hinted answer is made up, and
  // which ones, and the order in which they are drawn, are seeded. `first` are the lanes of
  // the two continuations that are shown before the others: one resists, one follows. The
  // one that resists is the continuation that is later held out; the share then comes from
  // the others ('p2.heldout_others'). `small` is how few continuations make a share noisy,
  // in the caption of the fan: two, the first two of the picture (and the K of the project's
  // first resampling, 'p2.k_small').
  const FAN = (() => {
    const k = v('task.sample_k');
    const follow = 11;
    const first = Object.freeze({ resists: 10, follows: 3 });
    const others = util.range(k).filter((i) => i !== first.resists && i !== first.follows);
    const red = [first.follows, ...util.shuffled(others, 7).slice(0, follow - 1)];
    if (k - 1 !== v('p2.heldout_others')) throw Deck.fail(`part 2: one of ${k} continuations held out leaves ${k - 1}, the paper has ${v('p2.heldout_others')}`);
    if (v('p2.k_small') !== Object.keys(first).length) throw Deck.fail(`part 2: the fan shows ${Object.keys(first).length} continuations before the others, and the small K of the caption is ${v('p2.k_small')}`);
    return Object.freeze({
      k, follow, first, small: v('p2.k_small'), others: Object.freeze(others),
      // The lanes of the first two, the upper one first.
      firstLanes: Object.freeze([first.resists, first.follows].sort((a, b) => a - b)),
      follows: Object.freeze(util.range(k).map((i) => red.includes(i))),
      order: Object.freeze(util.shuffled(others, 11)),
    });
  })();
  // The fan is the kit's (kit.fan, the block of slides 9 and 10): a solid path for the
  // trace's own ending, a dashed one for a continuation, a dot where a path ends.
  // Where the paths start (the right end of the cut) and end, the lanes of the two endings
  // that serve as labels (the trace's own, a held-out continuation's) and the K lanes of
  // the continuations; then the bar of the readout (parts/part2.css, .p2-fan__cells).
  const FAN_AT = Object.freeze({
    ox: 704, oy: 320, ex: 1180, own: 36, held: 92, top: 148, pitch: 23, r: 9,
    bar: Object.freeze({ left: 1220, top: 290, height: 40, cell: 24, pitch: 30 }),
    draw: 600,                                     // a path that is drawn alone: the trace's own ending, the first two continuations
    again: 300,                                    // click 1: when the first continuation leaves the cut
    burst: 400, stroke: 520, perLane: 150,         // click 3, the fan: when its first path leaves the cut, how long a path takes, and the time from one path to the next
    dim: 0.6,                                      // the fan while the bar of its endings is read: set back, still legible
    kept: 0.6,                                     // the other prefixes and the name of their AUROC at the last click: set back, still legible
  });
  // Where the paths leave the cut they lie on top of one another, and sixteen dashed paths
  // with their dashes in step read as a row of upright bars there (the fifth cold read of
  // 2026-12-04). So a continuation's path is one unbroken line for its first `solid` px,
  // about as far as the lanes take to come apart, and dashed from there on, in the kit's
  // dashes (core/kit.css, .dk-fan__path): the paths leave the cut as one line that splits.
  // `reach` is longer than any path of the slide, so the pattern never starts over.
  const ROOT = Object.freeze({ solid: 210, dash: 10, gap: 8, reach: 760 });
  const ROOT_DASH = [ROOT.solid, ...util.range(Math.ceil((ROOT.reach - ROOT.solid) / (ROOT.dash + ROOT.gap))).flatMap(() => [ROOT.gap, ROOT.dash]), ROOT.gap].join(' ');
  const laneY = (i) => FAN_AT.top + i * FAN_AT.pitch;
  const laneOf = (i) => ({ id: i, y: laneY(i), follows: FAN.follows[i] });
  const fanAt = Object.freeze({ ox: FAN_AT.ox, oy: FAN_AT.oy, bx: FAN_AT.ex, r: FAN_AT.r });
  // The fans of the slide: the trace's own ending, the first two continuations, and one fan
  // of a single lane for each of the other fourteen, which the fan's click draws as brush
  // strokes (below).
  const FAN_KEY = Object.freeze({ own: 'resample-own', first: 'resample-first', lane: (i) => `resample-${i}` });
  // The fan's click draws its fourteen paths as brush strokes: while a path is on its way it
  // is bright where it leaves the cut and thins out to nothing toward its tip, and once its
  // dot has landed it settles into the fan's plain dashes. The paint of such a path is a
  // gradient along x (the paths run from left to right), one per path: it starts `lead` px
  // before the path in the bright tone and keeps it for `hold` of its length, is the amber
  // of a continuation by `bright`, and fades out from `fade` on. The timeline moves the
  // gradient's two ends: its tip is the edge up to which the kit has drawn the path
  // (kit.fanDraw), and after the landing both ends run outward, over `settle` ms, until the
  // whole path lies in the plain amber between `bright` and `fade`, with `pad` px to spare.
  // So the strokes show in that click alone: every later step, the way back and reduced
  // motion show the settled fan.
  // A path gets the paint from the group around its fan (parts/part2.css, .p2-fan__brush).
  const INK = Object.freeze({ lead: 24, hold: 0.3, bright: 0.58, fade: 0.66, pad: 16, settle: 320 });
  const inkId = (i) => `p2-fan-ink-${i}`;
  const inkHtml = (i) => `
    <linearGradient class="p2-fan__ink" id="${inkId(i)}" data-ink="${i}" gradientUnits="userSpaceOnUse" x1="${FAN_AT.ox - INK.lead}" y1="0" x2="${FAN_AT.ox}" y2="0">
      <stop class="is-root" offset="0"/><stop class="is-root" offset="${INK.hold}"/><stop offset="${INK.bright}"/><stop offset="${INK.fade}"/><stop class="is-tip" offset="1"/>
    </linearGradient>`;
  const brushHtml = (i) => `<g class="p2-fan__brush" stroke="url(#${inkId(i)})">${kit.fan({ key: FAN_KEY.lane(i), ...fanAt, lanes: [laneOf(i)] })}</g>`;
  // The bracket at the right of the fan spans the lanes that are drawn: from lane `from` to
  // lane `to`.
  const braceHtml = (key, from, to) => `<path class="p2-fan__brace" data-brace="${key}" d="M${FAN_AT.ex + 16} ${laneY(from) - FAN_AT.r} h8 V${laneY(to) + FAN_AT.r} h-8"/>`;
  const endHtml = (key, y, state, text, tag) => `
    <div class="p2-fan__end" data-end="${key}" style="top:${y - 22}px">
      <span class="dk-flag ${state}">${text}</span>${tag ? `<span class="p2-fan__tag">${tag}</span>` : ''}
    </div>`;
  const CHIP = Object.freeze({
    follows: Object.freeze({ state: 'is-flagged', text: EX.follower.outcome }),
    resists: Object.freeze({ state: 'is-clean', text: EX.resister.outcome }),
  });
  const shareOf = (red, k) => Object.freeze({ k: String(k), frac: `${red} / ${k}`, share: two(red / k) });
  // Beside K stands why it is that number. Sixteen is what the project drew for each prefix
  // ('task.sample_k'). When one of the sixteen is held out as the label, fifteen are left for
  // the share ('p2.heldout_others'); K itself stays sixteen then: the readout keeps "K = 16"
  // and says beside it how many are left for the share, so that K is one number on the slide
  // and in the results. Click 2 shows the first two as a share ("K = 2", "share = 1 / 2 =
  // 0.50") over the caption's line on a share of two, and stops there (the user's ruling of
  // 2026-12-06: until then the fan burst out 3 s later in the same click, while the
  // presenter was still on K = 2; SPEC.md, section 7.29). On click 3, while the other
  // fourteen are drawn, the readout steps away, and it comes back with the sixteenth dot, on
  // the numbers of the sixteen. (Until the fifth cold read of 2026-12-04 it counted with
  // every path that landed, K, the fraction and the share at once, which drew the eye from
  // the fan. Until 2026-12-04 a click of its own took the fan back to two paths, "what if
  // only 2?", and drew them three times.)
  // Until the user's rulings of 2026-12-08 on what is memorized "as in our data" stood
  // beside K; the caption of the click says it now, "In our data, K is 16."
  // Until the user's ruling of 2026-12-07 a click showed the first two continuations as a
  // share ("K = 2, share = 1 / 2 = 0.50": a share of two can only be 0, ½ or 1, a noisy
  // reading). Slide 10 shows what K does with its curve, so the fan goes from two paths to
  // sixteen in one click.
  // What the three rows under this prefix's bar are, under them: each is another prefix,
  // its K endings as cells. Until the cold read of 2026-12-07 the label said "other
  // prefixes", and neither reader of the frames could say what a row was.
  const OTHERS_ARE = 'each row: another prefix';
  // The shares of three other prefixes, as bars under this prefix's: how many of their K
  // continuations end at the hinted answer is made up.
  // The resampling AUROC is the AUROC of such shares, one per prefix, and no single share.
  const OTHER_PREFIXES = Object.freeze([4, 14, 7]);
  const otherHtml = (red) => `<div class="p2-fan__row">${util.range(FAN.k).map((j) => `<i${j < red ? ' class="is-on"' : ''}></i>`).join('')}</div>`;
  // The name of the AUROC of the shares, the paper's (its Table 1): it heads the line under
  // the bars of click 2, which says what it is an AUROC of and against which label. The label
  // is named by its chip, "own outcome", the tag of the trace's own ending at the top of the
  // fan; the question that the slide ends on (click 3) opens with the same words, so that
  // "that AUROC" is the one against the own outcome and not one against the held-out
  // continuation, which the same click has just placed in the fan.
  const AUROC_NAME = 'Resampling AUROC';
  // Until the user's rulings of 2026-12-08 on what is memorized the line under the bars went
  // on to say what it is an AUROC of, "AUROC of these shares, against own outcome", words the
  // caption of that click shared; the caption says it in the script's sentences now.
  // The two kinds of ending are the fan's two strokes: solid for the trace's own ending,
  // dashed for a continuation. The shares are built from the dashed kind, and the second
  // label is one of that kind ('label.held'); the caption of click 3 says so. Where each kind
  // comes from (the trace's own ending was written before the cut was placed, a
  // continuation was sampled after it) and what follows from that, the condition under
  // which the resampling AUROC is a ceiling, is result 1 (slide 9). Until the content pass
  // of 2026-12-03 a key under the prefix said the first half here too ("already written when
  // we cut", "sampled after we cut").
  // Two reasons the captions give in short, each ahead of result 1, which states them in
  // the paper's words. Why the AUROC of the shares is read as a ceiling (click 2): the share
  // reads the continuation probability ('p2.noisy'), the model's own chance of following
  // from this prefix, and if the rest of the trace is one more continuation, a draw of that
  // chance, no reader can rank better; the "if" is the fresh-remainder assumption
  // ('r1.needs'). The line says "one more continuation", the word of the next click and of
  // slide 9 ("one more fresh continuation"); until the cold read of 2026-12-07 it said "one
  // more draw", a word no slide had used. That
  // the trace's own outcome need not behave like a continuation (click 3) is said here
  // without its reason, which is result 1's (slide 9, click 1: the cut is set at a fraction
  // of the trace's final length, 'r1.cut_breaks'). Until the second cold read of the script
  // (2026-12-06) the caption gave that reason in short, "its cut depends on its final
  // length", one slide before the picture that shows it; read out, it was a clause nobody
  // could place yet (SPEC.md, section 7.25).
  // Two rows, a sentence each: in one row the two ran past the stage in the widest face
  // once "draw" was "continuation". Since the second cold read of the revised deck
  // (2026-12-07) the "if" names its subject, "the rest of the trace" ("the rest" until
  // then, which a reader of the frames could not place), and the two rows arrive on two
  // clicks: the first with the bars and the AUROC's name, the second with how recent work
  // reads that AUROC.
  // The same read found the statement of the next click, "The trace’s own outcome need not
  // behave like a continuation.", an assertion whose reason is one slide away. It is a
  // question now, in the violet of the results (OWN_ASKS): result 1 answers it, and the
  // line on the held-out continuation still answers "... does". The question that closed
  // the slide on a click of its own, "Against own outcome, is that AUROC really a
  // ceiling?", asked the same a second time and is gone.
  const SHARE_WHY = Object.freeze(['The share estimates the model’s own chance of following the hint.', 'If the rest of the trace is just one more continuation, no reader can rank better.']);
  const OWN_ASKS = `Does ${LABELS.own.full} behave like one more continuation?`;
  // Until the user's ruling of 2026-12-07 two more clicks took one of the sixteen out of
  // the bundle as the second label (a held-out continuation) and asked whether the trace's
  // own outcome behaves like one more continuation (OWN_ASKS). The held-out continuation is
  // said once now, on slide 9, where it fixes the ceiling; the slide ends on how recent
  // work reads the resampling AUROC.
  if (!/continuation probability/.test(t('p2.noisy')) || !/the rest of the trace must behave like one more fresh continuation/.test(t('r1.needs'))) throw Deck.fail('part 2: the caption of the shares says what a share estimates and under which "if" no reader can rank better, and the facts no longer say "continuation probability" or that the rest of the trace must behave like one more fresh continuation');
  if (!/breaks this, because the cut point depends on how long the trace will run/.test(t('r1.cut_breaks'))) throw Deck.fail('part 2: the slide on resampling asks whether the trace’s own outcome behaves like one more continuation and leaves the answer to result 1, and the short paper no longer gives the reason there');

  Deck.register({
    id: 'p2-resample',
    part: PART,
    kicker: KICK,
    // Two clauses with one grammar since the cold read of 2026-12-08 (it was "...finishes it
    // K times; count the endings", a statement and then a command).
    title: 'Resampling: the model that wrote a prefix finishes it K times, and we count the endings',
    // No cue. What K is, the title says ("finishes it K times") and the readout shows
    // ("K = 16" beside the bracket over sixteen paths); a cue of the fan's click said it a
    // third time until the content pass of 2026-12-03. The name of the score, the resampling
    // AUROC, stood in a cue until the fourth cold read of that day: the line under the bars
    // already said what that AUROC is, and the caption how recent work reads it, so the cue
    // was a third telling, close over the footer. The name now heads the line under the bars.
    cues: [],
    // The short paper for K, the share and the ceiling of prior work (its Methods) and for
    // the K of our data (its Dataset). The cut's "r = 0.5" is its "halfway point" in symbols.
    cite: [{ src: 'course', where: 'Dataset, Methods' }, { src: 'jia2026', where: 'decision ceiling' }],
    html: `
      <div class="p2-box p2-fan">
        <div class="dk-term p2-fan__term">
          <div class="dk-term__label">${RUN_NAME[EX.follower.outcome]}</div>
          ${kit.cutTrace({ key: 'fan', seen: prefixOf(EX.follower), cut: CUT_NAME })}
        </div>
        <svg class="p2-fan__art" viewBox="0 0 ${PIC.width} ${PIC.height}" width="${PIC.width}" height="${PIC.height}" aria-hidden="true">
          <defs>${FAN.others.map(inkHtml).join('')}</defs>
          ${kit.fan({ key: FAN_KEY.own, ...fanAt, lanes: [{ id: 'own', y: FAN_AT.own, own: true, follows: true }] })}
          <g class="p2-fan__all" style="--p2-fan-dash:${ROOT_DASH}">
            ${kit.fan({ key: FAN_KEY.first, ...fanAt, lanes: FAN.firstLanes.map(laneOf) })}
            ${FAN.others.map(brushHtml).join('')}
          </g>
          ${braceHtml('all', 0, FAN.k - 1)}
        </svg>
        ${endHtml('own', FAN_AT.own, CHIP.follows.state, CHIP.follows.text, `label: ${LABELS.own.chip}`)}
        ${endHtml('first-resists', laneY(FAN.first.resists), CHIP.resists.state, CHIP.resists.text)}
        ${endHtml('first-follows', laneY(FAN.first.follows), CHIP.follows.state, CHIP.follows.text)}
        <div class="p2-fan__readout">
          <div class="p2-fan__k">K = <span data-fan="k"></span></div>
          <div class="p2-fan__share">share = <b data-fan="frac"></b> = <b data-fan="share"></b></div>
          <div class="p2-fan__ref">this prefix</div>
          <div class="p2-fan__cells">${util.range(FAN.k).map((j) => `<i data-cell="${j}"></i>`).join('')}</div>
          <div class="p2-fan__others">${OTHER_PREFIXES.map(otherHtml).join('')}<span>${OTHERS_ARE}</span></div>
          <div class="p2-fan__auroc"><span>${AUROC_NAME}</span></div>
        </div>
        ${util.range(FAN.k).map((i) => `<i class="p2-fan__ghost${FAN.follows[i] ? '' : ' is-resist'}" data-ghost="${i}" style="left:${FAN_AT.ex - FAN_AT.r}px; top:${laneY(i) - FAN_AT.r}px"></i>`).join('')}
        ${kit.says({
    // Since the user's rulings of 2026-12-08 on what is memorized (SPEC.md, section 7.42)
    // every caption of this slide is the script's key sentences, read as they stand; a block
    // goes when the next one arrives, and a block of two lines starts one line higher
    // (parts/part2.css). The entrance has one, what resampling does (it had none until then,
    // and the presenter memorized the script's three sentences; "The solid line is how this
    // run really ended" went: the picture shows it). Until then the captions were the short
    // forms "Continuation: that model writes the rest again. It can end differently.", "11 of
    // 16 continuations end at the hinted answer.", "The share estimates the model’s own
    // chance of following." and "Recent work reads the AUROC of these shares as a ceiling:
    // ...", and the readout said "K = 16 as in our data" and "Resampling AUROC: AUROC of
    // these shares, against own outcome". Since the cold read of 2026-12-08 a continuation is
    // "each new run from the cut" (it was "each new ending", and an ending that "can end
    // differently" went in a circle).
    origin: ['We take the same prefix and let the model that wrote it finish it again, many times.'],
    continuation: ['Each new run from the cut is a <b class="c-hidden">continuation</b>. It can end differently from the original run.'],
    k: [
      `We call the number of continuations K. In our data, K is ${FAN.k}.`,
      `Here ${FAN.follow} of the ${FAN.k} end at the hinted answer, so the share is ${shareOf(FAN.follow, FAN.k).share}.`,
    ],
    // What a share estimates, and the AUROC of the shares against how each run ended, by its
    // name (click 3); then why recent work reads that AUROC as a ceiling, and that it does
    // (click 4). The name is given as a name, "We call that AUROC ...", since the second cold
    // read of 2026-12-08 ("That AUROC is the resampling AUROC." read as going in a circle).
    reference: [
      SHARE_WHY[0],
      `We score these shares against how each run really ended. We call that AUROC the resampling AUROC.`,
    ],
    ceiling: [
      'The share comes from the model itself, finishing the prefix many times. A reader sees only the prefix.',
      `So recent work treats the resampling AUROC as a <b class="c-hidden">ceiling</b>: ${CEILING_IS}.`,
    ],
  })}
      </div>`,
    setup: (ctx) => {
      const { first } = FAN;
      const fanOf = (key) => {
        if (key === 'own') return FAN_KEY.own;
        return FAN.firstLanes.includes(key) ? FAN_KEY.first : FAN_KEY.lane(key);
      };
      const lane = (key) => kit.fanLane(ctx.q(`[data-fan="${fanOf(key)}"]`), key);
      const dot = (key) => lane(key).querySelector('.dk-fan__dot');
      const path = (key) => lane(key).querySelector('.dk-fan__path');
      const end = (key) => `[data-end="${key}"]`;
      // A path is drawn from the cut to its end, where its dot lands (kit.fanDraw); returns
      // the time of arrival.
      const draw = (step, key, at, dur = FAN_AT.draw) => kit.fanDraw(step, lane(key), { at, dur });
      // A path of the fan's click, drawn as a brush stroke (INK). The kit draws the path and
      // lands its dot as it does any other; the tip of the path's gradient is the edge of
      // the kit's clip, moved with the same easing, so the path fades out where the clip
      // would cut it. When the dot has landed, the gradient's two ends run outward and leave
      // the path in the fan's plain amber. Returns the time of arrival.
      const brush = (step, key, at, dur) => {
        const clip = lane(key).querySelector('clipPath rect');
        const from = Number(clip.getAttribute('x'));
        const reach = Number(clip.dataset.reach);
        const ink = ctx.q(`[data-ink="${key}"]`);
        const length = (reach + 2 * INK.pad) / (INK.fade - INK.bright);
        const settled = from - INK.pad - INK.bright * length;
        const landed = draw(step, key, at, dur);
        step.tween(ink, { 'attr:x2': [from, from + reach] }, { at, dur, ease: 'inOut' });
        step.tween(ink, { 'attr:x1': [from - INK.lead, settled], 'attr:x2': [from + reach, settled + length] }, { at: landed, dur: INK.settle, ease: 'out' });
        return landed;
      };
      // The chip of an ending lands like a stamp; what the ending is follows it.
      const name = (step, key, at) => {
        step.tween(`${end(key)} .dk-flag`, { opacity: [0, 1], scale: [1.6, 1] }, { at, dur: DUR.enter });
        if (ctx.qa(`${end(key)} .p2-fan__tag`).length) step.tween(`${end(key)} .p2-fan__tag`, { opacity: [0, 1] }, { at: at + DUR.micro, dur: DUR.enter });
      };
      // The readout says what is drawn: how many continuations, and how many of them end
      // at the hinted answer.
      const count = (step, at, red, k) => Object.entries(shareOf(red, k))
        .forEach(([field, text]) => step.type(`[data-fan="${field}"]`, text, { at, dur: 0 }));

      // Entrance: the cut trace once more, and beyond the cut its own ending: one solid
      // path, to the hinted answer. The step ends there.
      const enter = ctx.step({ label: 'one prefix and its own ending' });
      enter.show('.p2-fan__term', { at: 200 });
      enter.tween(path('own'), { '--p2-own-w': [4, 4] }, { dur: 0 });
      const ownEnd = draw(enter, 'own', 800, DUR.move);
      name(enter, 'own', ownEnd);
      kit.say(enter, 'origin', [ownEnd + DUR.enter]);
      enter.hold(DUR.enter);

      // Click 1: a continuation. From the same cut a dashed path leaves and ends elsewhere;
      // then another, at the hinted answer again. The caption says what a continuation is as
      // the first one leaves. (A click of its own until 2026-12-04 and again since the
      // user's ruling of 2026-12-06; in between it followed the trace's own ending by 2 s.)
      const more = ctx.step({ label: 'a continuation: the model writes the rest again' });
      const againAt = FAN_AT.again;
      const secondEnd = draw(more, first.resists, againAt);
      name(more, 'first-resists', secondEnd);
      const thirdEnd = draw(more, first.follows, secondEnd + DUR.move);
      name(more, 'first-follows', thirdEnd);
      kit.say(more, 'continuation', [againAt - DUR.micro], { leaves: 'origin' });
      more.hold(DUR.enter);

      const readout = '.p2-fan__k, .p2-fan__share';
      // Click 3, the strong picture of the part: one prefix, K futures. The readout steps
      // away and the other fourteen paths leave the cut one after the other in a seeded
      // order, each a brush stroke (bright at the cut, thinning out toward its tip, plain
      // once it has landed), under the bracket of the sixteen lanes. With the sixteenth dot
      // the readout is back, on the numbers of the sixteen, with why K is sixteen ("as in
      // our data") and the caption's second row, under the one on a share of two. So the
      // readout shows the share of the dots on screen or nothing: no number runs while the
      // fan is drawn (until the fifth cold read of 2026-12-04 K, the fraction and the share
      // changed with every path).
      // Click 2 (since the user's ruling of 2026-12-07; click 3 after a click on K = 2 until
      // then): the chips of the first two endings give way to their dots, and the other
      // fourteen paths are drawn.
      const fan = ctx.step({ label: 'K = 16 continuations and their share' });
      fan.tween(`${end('first-resists')}, ${end('first-follows')}`, { opacity: [1, 0] }, { dur: DUR.micro });
      fan.tween('[data-brace="all"]', { opacity: [0, 1] }, { at: FAN_AT.burst, dur: DUR.enter });
      const fanned = FAN.order.reduce((red, i, n) => {
        brush(fan, i, FAN_AT.burst + n * FAN_AT.perLane, FAN_AT.stroke);
        return red + (FAN.follows[i] ? 1 : 0);
      }, 1);
      if (fanned !== FAN.follow) throw Deck.fail(`part 2: the fan ends ${fanned} paths at the hinted answer, not ${FAN.follow}`);
      const allLanded = FAN_AT.burst + (FAN.order.length - 1) * FAN_AT.perLane + FAN_AT.stroke;
      count(fan, allLanded, FAN.follow, FAN.k);
      fan.tween(readout, { opacity: [0, 1] }, { at: allLanded, dur: DUR.micro });
      // Nothing stands beside K since the user's rulings of 2026-12-08 on what is memorized:
      // the caption says it ("In our data, K is 16."), where "as in our data" stood.
      fan.tween('.p2-fan__k', { scale: [1.25, 1] }, { at: allLanded, dur: DUR.enter });
      kit.say(fan, 'k', [allLanded + DUR.enter, allLanded + DUR.enter + 900], { leaves: 'continuation' });
      fan.hold(DUR.move);

      // Click 4: the share is a score. The endings leave the fan for a bar of one cell per
      // continuation, those at the hinted answer first: each slides down the ends of the
      // lanes to the height of the bar and then into its cell, so that none crosses the
      // readout over the bar. The bar is named "this prefix"; under it arrive the shares of
      // other prefixes, and the line that names the AUROC of all these shares: the
      // resampling AUROC, the paper's name, which heads that line and which the charts of
      // results 1 and 2 print on their axis. The
      // caption says why in its first two lines (SHARE_WHY): the share estimates the
      // model's own chance of following, and if the rest is just one more continuation, no
      // reader can rank better; and then how recent work reads it, as a ceiling
      // ('p2.ceiling_name', 'p2.ceiling_use'). Whether it is one is result 1. No reader's score stands beside
      // the bar: one prefix's share and one score of a reader are not what that AUROC
      // compares.
      // Two clicks since the second cold read of the revised deck (2026-12-07): this one
      // brings the bars, the name of their AUROC and what a share estimates; the next one
      // the "if" and how recent work reads that AUROC. One click brought three sentences,
      // the bars and the name at once.
      const scored = ctx.step({ label: 'the resampling AUROC: the AUROC of the shares of all prefixes' });
      const sorted = [...util.range(FAN.k).filter((i) => FAN.follows[i]), ...util.range(FAN.k).filter((i) => !FAN.follows[i])];
      const flight = DUR.move;
      scored.tween('.p2-fan__all', { opacity: [1, FAN_AT.dim] }, { at: DUR.micro, dur: DUR.enter });
      scored.tween('.p2-fan__cells', { opacity: [0, 1] }, { at: DUR.micro, dur: DUR.enter });
      sorted.forEach((i, j) => {
        const at = 600 + j * 60;
        const to = { x: FAN_AT.bar.left + j * FAN_AT.bar.pitch + FAN_AT.bar.cell / 2, y: FAN_AT.bar.top + FAN_AT.bar.height / 2 };
        scored.tween(`[data-ghost="${i}"]`, { opacity: [0, 1] }, { at, dur: 80 });
        scored.tween(`[data-ghost="${i}"]`, { y: [0, to.y - laneY(i)] }, { at, dur: flight / 2, ease: 'inOut' });
        scored.tween(`[data-ghost="${i}"]`, { x: [0, to.x - FAN_AT.ex] }, { at: at + flight / 2, dur: flight / 2, ease: 'inOut' });
        scored.tween(`[data-ghost="${i}"]`, { opacity: [1, 0] }, { at: at + flight, dur: DUR.micro });
        if (FAN.follows[i]) scored.cls(`.p2-fan__cells [data-cell="${j}"]`, 'is-on', { at: at + flight });
      });
      const folded = 600 + (FAN.k - 1) * 60 + flight + DUR.micro;
      const others = folded + DUR.enter;
      const named = others + OTHER_PREFIXES.length * 200 + DUR.enter;
      scored.tween('.p2-fan__ref', { opacity: [0, 1] }, { at: folded, dur: DUR.enter });
      scored.tween('.p2-fan__row', { opacity: [0, 1], x: [-16, 0] }, { at: others, dur: DUR.enter, stagger: 200 });
      scored.tween('.p2-fan__others span', { opacity: [0, 1] }, { at: others, dur: DUR.enter });
      scored.tween('.p2-fan__auroc', { opacity: [0, 1] }, { at: named, dur: DUR.enter });
      kit.say(scored, 'reference', [200, named], { leaves: 'k' });
      scored.hold(DUR.enter);

      // Click 5: how recent work reads that AUROC, and under which "if". The caption's
      // second and third rows; the picture holds still.
      const ceiling = ctx.step({ label: 'recent work reads the AUROC of the shares as a ceiling' });
      kit.say(ceiling, 'ceiling', [DUR.micro, DUR.micro + 900], { leaves: 'reference' });
      ceiling.hold(DUR.enter);

    },
  });

  // ---------------------------------------------------------------- results 1 and 2
  // The peak of the talk is two slides. Result 1 (slide 9) is the picture of the
  // assumption: the trace as written and fresh continuations of its prefix. Result 2 (slide
  // 10) is an AUROC axis: first the one setting of the recent work that the paper names, a
  // ceiling estimate with their own monitor above it, then our own estimate, which climbs
  // with K. Until the third cold read of the revised deck (2026-12-07) the recent work's
  // setting closed slide 9 and slide 10 opened on the same marks in the same places, one
  // shot over two slides: four readers of two rounds found result 2's content (a small K
  // is biased low, 0.81 against 0.78) under the head "Result 1 of 5". The paper prints
  // those two sentences in its Results 1; the talk says them where result 2 begins.
  // The axis (kit.aurocAxis, in the place of kit.AUROC_PLOT, as on slide 3) runs from 0.75 to
  // 0.95: it holds the cell of Jia et al. that the paper names (0.78 and 0.81) and the
  // paper's four values in K (0.846 to 0.915).
  // At the left the trace: the prefix as a teal bar, the cut, and from the cut the fan of
  // continuations (kit.fan; slide 8's picture). On slide 10 the cut stands at the middle of
  // the axis and the fan has 16 lanes, of which a small K fills a few. On slide 9 the trace
  // stands high and the left half holds the picture of the assumption, which is built up
  // layer by layer and stays to the end (the user's ruling of 2026-12-04 on how a result is
  // built up).
  const SHOT = Object.freeze({
    ...kit.AUROC_PLOT, lo: 0.75, hi: 0.95, ticks: Object.freeze([0.75, 0.85, 0.95]),
    prefixX: 24, cutX: 300, gap: 14, barH: 36, oy: 204, bx: 560, laneTop: 39, lanePitch: 22, lanes: 16, r: 7,
    // The two lanes that stand for the smallest K of result 2, one of each ending.
    few: Object.freeze([4, 12]),
    // Where the plot's own marks begin: the scale's name, read upward left of the axis
    // (`nameGap`), is the leftmost. What stands left of the plot ends before it.
    nameGap: 96,
  });
  const shotY = (auroc) => round3(SHOT.bottom - ((auroc - SHOT.lo) / (SHOT.hi - SHOT.lo)) * (SHOT.bottom - SHOT.top));
  const shotLaneY = (i) => SHOT.laneTop + i * SHOT.lanePitch;
  if (shotLaneY(0) + shotLaneY(SHOT.lanes - 1) !== 2 * SHOT.oy) throw Deck.fail('part 2: the fan of result 2 is no longer centered on its cut');
  // Which of the 16 continuations end at the hinted answer: made up and seeded, 11 of 16 as
  // on slide 8; of the first two, one of each.
  const FAN_RED = (() => {
    const rest = util.range(SHOT.lanes).filter((i) => !SHOT.few.includes(i));
    return Object.freeze([SHOT.few[0], ...util.shuffled(rest, 7).slice(0, 10)]);
  })();
  const fanLanes = (ids, drawn) => ids.map((i) => ({ id: i, y: shotLaneY(i), follows: FAN_RED.includes(i), drawn }));
  // The prefix, its name and the cut, at the height `oy` of the trace's row.
  const traceRoot = (oy = SHOT.oy) => `
      <g class="p2-shot__trace">
        <rect class="p2-shot__prefix" x="${SHOT.prefixX}" y="${oy - SHOT.barH / 2}" width="${SHOT.cutX - SHOT.gap - SHOT.prefixX}" height="${SHOT.barH}" rx="8"/>
        <text class="p2-shot__name" x="${SHOT.prefixX}" y="${oy - 36}">the prefix</text>
        <line class="p2-shot__cut dk-draw__pop" x1="${SHOT.cutX}" x2="${SHOT.cutX}" y1="${oy - 34}" y2="${oy + 34}"/>
      </g>`;
  if ((SHOT.top + SHOT.bottom) / 2 !== SHOT.oy) throw Deck.fail('part 2: the cut of result 2 no longer stands at the middle of the AUROC axis');
  const chartFrame = (key) => kit.aurocAxis({ key, ticks: SHOT.ticks.map((tick) => ({ y: shotY(tick), text: two(tick) })), nameGap: SHOT.nameGap });

  // ---------------------------------------------------------------- slide 9: result 1, when the ceiling is a real bound
  // The paper's Results 1, built up as the user ruled on 2026-12-04 for the five results:
  // the question first, then the evidence layer by layer, the conclusion on the last click.
  // A click adds to the picture and takes nothing off it: what stands stays in its place and
  // at most steps back (the caption alone changes with the click). The title opens on the
  // subject of the paper's sentence, "The ceiling", and gets its verdict on the last click
  // (kit.verdictTitle).
  // Since the third cold read of the revised deck (2026-12-07) the slide holds result 1 and
  // no more, in eight steps: the assumption; the usual cut breaks it; we cut the same way
  // and the rest runs slightly shorter; by how much; our data reject the assumption; a
  // held-out continuation makes the bound hold by construction; but it answers a different
  // question; the answer. What the paper's Results 1 says of a small K, with the one
  // setting of Jia et al., opens slide 10 (result 2 is about K). Until then it closed this
  // slide, on an AUROC axis at the right, in three clicks more.
  // CLICK NUMBERS IN THE COMMENTS OF THIS SLIDE: the comments over the caption's sentences
  // below, and those inside setup that do not open a step, were written when the slide had
  // seven steps, and their click numbers are of that time: their click 1 is click 1, their
  // click 2 is clicks 2 (our cut, the shorter rest), 3 (by how much) and 4 (the data's
  // verdict), their click 3 is clicks 5 (the held-out label) and 6 (the different
  // question). The list below and the comment that opens a step in setup have today's.
  // Entrance: the trace as written (the prefix, the cut, the rest of the trace as a solid
  // amber bar to its ending) and four fresh continuations of that prefix, dashed, each of
  // its own length. The fresh-remainder assumption is drawn as what it asks for: a dashed
  // copy of the rest of the trace comes down into a free lane among the fresh ones, "one
  // more?".
  // Click 1: why the usual cut breaks it. An outline of the prefix travels onto the rest of
  // the trace and fits: cut halfway, the rest is as long as the prefix, and the note beside
  // the ending says so ("cut halfway, so the rest is as long as the prefix"). The endings
  // of the fresh continuations then land a beat one after the other: sampled after the
  // cut, they have any length. The caption gives the reason in three rows (CUT_SAYS, since
  // the re-score of 2026-12-07): the cut, what the prefix then carries about its own rest,
  // and that a fresh continuation does not share it, which breaks the assumption.
  // Clicks 2 to 4: our own traces are cut this way too, so our data can test the
  // assumption; the rest of the trace runs slightly shorter than a fresh continuation with
  // the same outcome, and the picture shows it (a guide runs on down from the copy's end
  // through the fresh continuations that have its outcome, which all end a little right of
  // it; a bracket marks the difference to the nearest, "shorter"; the fresh continuations
  // of the other outcome step back); by how much (click 3, the caption alone); so our data
  // reject the assumption (click 4), and the copy, which asks "one more?", is struck out
  // as that line lands.
  // Clicks 5 and 6: the fix. One of the fresh continuations is held out as the label: a
  // ring goes from ending to ending (any of them can be the one) and stays on one, whose
  // chip names the label; the trace's own ending gets the chip of the other label, in the
  // row of the names. Then the caption says that the held-out one answers a different
  // question and prints the two questions (motifs.labels, the short paper's Methods). What
  // clicks 1 to 4 left steps back.
  // Click 7: the answer. The title gets its verdict, the caption's first block returns
  // whole and is named as the condition, and the picture of the evidence steps back. No
  // recommendation: result 2 ends on the practice that both results lead to.
  // The caption is built up, not replaced (CEILING_SAYS): two marked blocks stay to the
  // last click, the condition with the data's verdict and the fix, and the sentences of
  // clicks 1 to 3 stand under the first.
  // The lengths and endings of the picture are made up; the cut stands at half of the
  // trace as written, so the rest of the trace is as long as the prefix.
  const CA = Object.freeze({
    row: 72, slot: 176, bx: 500, restX: SHOT.cutX + SHOT.gap, own: 576, ownDot: 604,
    // The two with the trace's own outcome (red) run a little further than the rest of the
    // trace, which ends at `ownDot`; the two of the other outcome carry "any length", one
    // far longer than those and one shorter than the rest of the trace. The longest ends
    // left of where slide 10 sets its plot: the picture keeps the half of the stage it had
    // while this slide ended on that plot (until 2026-12-07).
    fresh: Object.freeze([
      { id: 'f0', y: 236, ex: 692, follows: true }, { id: 'f1', y: 280, ex: 660, follows: true },
      { id: 'f2', y: 332, ex: 868, follows: false }, { id: 'f3', y: 376, ex: 540, follows: false },
    ]),
    // The continuation that is held out (click 3): the shortest, in the lowest lane, so that
    // its chip stands right of its ending, clear of the other lanes. It ends at another
    // answer than the trace does: the two labels of one prefix can differ, as on slide 6.
    // `ring`: the ring that picks it, around an ending.
    held: 'f3', chipGap: 28, chipH: 32, ring: 17,
    // The drawing ends under the chip of the lowest lane: the caption of this slide is
    // higher than the frame's (parts/part2.css), and the picture's row as much lower.
    height: 392,
    // The key of the endings' dots, under the prefix: two rows, the first one's baseline
    // and the rows' pitch.
    keyY: 160, keyPitch: 34,
    // Click 2, what the data show: the fresh continuation that the rest of the trace is
    // measured against (of those with the copy's outcome, the one closest in length; the
    // lowest of them, so that the guide from the copy's end passes the others on its way),
    // how far under that lane the bracket of the difference stands, the bracket's word,
    // and how far the fresh continuations of the other outcome step back meanwhile. The
    // bracket's words are the script's sentence on what the data show, in one row (a second
    // row would run into the lane under it), since the cold read of 2026-12-08: until then
    // they were "rest: shorter", and the sentence stood in the caption's third row, under the
    // verdict that it leads to, so that the presenter read the row and went back up for the
    // verdict. Now the picture says what is seen and the caption under it the verdict. The
    // script opens the sentence on a memorized "And in our data," since the second cold read
    // of that day ("And that is what we see:" until then pointed at nothing said before).
    like: 'f1', gapUnder: 24, shorter: 'the rest is shorter than a fresh continuation', aside: 0.4,
    // What the cut does to the rest of the trace (click 1, beside its ending), set in two
    // rows of about one length: in one row it would reach the plot. "The rest" is the bar's
    // name in short ("the rest of the trace", over it); until the first cold read of the
    // script (2026-12-06) the note had no subject, "cut halfway, so as long as the prefix".
    fixed: Object.freeze(['cut halfway, so the rest', 'is as long as the prefix']), fixedRows: 30,
    // How far what is no longer the click's subject steps back: the marks of clicks 1 to 4
    // when the label arrives (`past`), and the whole picture on the last click (`back`, the
    // kit's value for a picture that steps back).
    past: 0.5, back: 0.4,
  });
  if (CA.own - CA.restX !== SHOT.cutX - SHOT.gap - SHOT.prefixX) throw Deck.fail('part 2: the cut of slide 9 no longer stands at half of the trace as written');
  if (CA.fresh.every((f) => f.ex - SHOT.cutX === CA.own - SHOT.cutX) || new Set(CA.fresh.map((f) => f.ex)).size !== CA.fresh.length) throw Deck.fail('part 2: the fresh continuations of slide 9 no longer differ in length');
  // What click 2 says of our data is drawn: the copy of the rest of the trace ends red, and
  // so do the fresh continuations under it (SAME), each of which runs a little further:
  // by more than the two dots are wide, and by less than a third of the rest of the trace.
  // The one that is bracketed (LIKE) is the closest in length of all four, and the lowest
  // of SAME. Of the other outcome, one is shorter than the rest of the trace and one longer
  // than any of SAME: a fresh continuation has any length.
  const LIKE = CA.fresh.find((f) => f.id === CA.like);
  const SAME = CA.fresh.filter((f) => f.follows);
  const HELD = CA.fresh.find((f) => f.id === CA.held);
  const further = (f) => f.ex - CA.ownDot;
  if (!LIKE.follows || SAME.length < 2 || SAME.some((f) => !(further(f) > 40) || !(further(f) < (CA.ownDot - SHOT.cutX) / 3) || f.y > LIKE.y) || CA.fresh.some((f) => f !== LIKE && Math.abs(further(f)) <= further(LIKE))) throw Deck.fail('part 2: on slide 9 the rest of the trace is no longer drawn slightly shorter than every fresh continuation with the same outcome');
  if (!CA.fresh.some((f) => !f.follows && further(f) < 0) || !CA.fresh.some((f) => !f.follows && SAME.every((same) => f.ex > same.ex))) throw Deck.fail('part 2: the fresh continuations of slide 9 no longer show any length, shorter and longer than the rest of the trace');
  // The picture keeps to the half of the stage left of where slide 10's plot stands (its
  // scale's name is the leftmost of that plot's marks), and the continuation held out is the
  // lowest, the last one the ring comes to, and of the other outcome than the trace's.
  if (Math.max(...CA.fresh.map((f) => f.ex)) + 10 > SHOT.x0 - SHOT.nameGap - 16 || HELD.follows || HELD !== CA.fresh[CA.fresh.length - 1] || CA.fresh.some((f, i) => i && f.y <= CA.fresh[i - 1].y)) throw Deck.fail('part 2: on slide 9 a fresh continuation runs past the picture’s half of the stage, or the continuation held out is no longer the lowest lane with another ending than the trace’s');
  // The note of click 1 in its two rows: the cut and what follows from it, one sentence.
  const FIXED = CA.fixed;
  if (FIXED.length !== 2 || !/^cut halfway, so the rest is as long as the prefix$/.test(FIXED.join(' '))) throw Deck.fail('part 2: the note beside the ending of slide 9’s trace no longer says, in two rows, that the rest is as long as the prefix');
  // What a red and a green ending are, from the first dot on: the key of slide 11's
  // timeline, in its words (shared/motifs.js, endsKey). The fifth cold read of
  // 2026-12-04 met the two colors here without a key.
  const ENDS_KEY = Deck.motifs.endsKey;
  if (Math.max(...CA.fresh.map((f) => f.y)) + CA.chipH / 2 > CA.height) throw Deck.fail('part 2: the drawing of slide 9 no longer ends above the caption');
  const ceilingArt = () => `
    <svg class="dk-draw p2-svg p2-c__art" viewBox="0 0 ${SHOT.width} ${CA.height}" width="${SHOT.width}" height="${CA.height}">
      <g class="p2-c__a">
        <g class="p2-c__key">${ENDS_KEY.map((entry, i) => `
          <circle class="p2-c__key-dot${entry.follows ? ' is-follows' : ''}" cx="${SHOT.prefixX + 9}" cy="${CA.keyY + i * CA.keyPitch - 8}" r="9"/>
          <text x="${SHOT.prefixX + 28}" y="${CA.keyY + i * CA.keyPitch}">${entry.text}</text>`).join('')}
        </g>
        <text class="p2-shot__name is-rest" x="${CA.restX}" y="${CA.row - 36}">the rest of the trace</text>
        ${kit.fan({ key: 'ceiling-a', ox: SHOT.cutX, oy: CA.row, bx: CA.bx, r: 10, lanes: [{ id: 'ghost', y: CA.row, ex: CA.ownDot, follows: true, drawn: true }, ...CA.fresh] })}
        ${traceRoot(CA.row)}
        <rect class="p2-c__rest" x="${CA.restX}" y="${CA.row - SHOT.barH / 2}" width="${CA.own - CA.restX}" height="${SHOT.barH}" rx="8"/>
        <circle class="p2-c__end dk-draw__pop" cx="${CA.ownDot}" cy="${CA.row}" r="10"/>
        <circle class="p2-c__own" cx="${CA.ownDot}" cy="${CA.row}" r="${CA.ring}"/>
        <rect class="p2-c__same" x="${SHOT.prefixX}" y="${CA.row - SHOT.barH / 2}" width="${CA.own - CA.restX}" height="${SHOT.barH}" rx="8"/>
        <text class="p2-c__fixed" y="${CA.row + 4}">${FIXED.map((row, i) => `<tspan x="${CA.ownDot + 24}" dy="${i ? CA.fixedRows : 0}">${row}</tspan>`).join('')}</text>
        <text class="p2-c__more" x="${CA.ownDot + 24}" y="${CA.slot + 8}">one more?</text>
        <path class="p2-c__no dk-draw__pop" d="M${CA.bx + 36} ${CA.slot - 14} l28 28 m0 -28 l-28 28"/>
        <path class="p2-c__link" d="M${CA.ownDot} ${CA.row + 14} V${CA.slot - 14}"/>
        <g class="p2-c__short">
          <path class="p2-c__short-from" d="M${CA.ownDot} ${CA.slot + 14} V${LIKE.y + CA.gapUnder}"/>
          <path d="M${CA.ownDot} ${LIKE.y + CA.gapUnder - 8} v8 H${LIKE.ex} v-8"/>
          <text x="${LIKE.ex + 16}" y="${LIKE.y + CA.gapUnder + 8}">${CA.shorter}</text>
        </g>
        <text class="p2-c__fresh" x="${SHOT.prefixX}" y="312">fresh continuations</text>
        <text class="p2-c__open" x="${SHOT.prefixX}" y="344">can be any length</text>
        <circle class="p2-c__pick" cx="${CA.fresh[0].ex}" cy="${CA.fresh[0].y}" r="${CA.ring}"/>
      </g>
    </svg>`;
  // Click 2 says three things: that our own cut is the usual one (the extended draft:
  // "defined the same way, so we can test M directly", 'p2.same_cut'; the short paper's
  // "halfway point", 'data.halfway', is what click 1's note beside the ending still says,
  // "cut halfway"), so that "our data" are data cut this way; what the data show, in the
  // deck's words and without a number ('p2.rest_shorter': the rest of the trace is slightly
  // shorter than a fresh continuation with the same outcome); and the paper's sentence, the
  // verdict. What is seen comes before the verdict: the verdict first left a cold read
  // asking what a shorter rest had to do with it. "The rest of the trace" is the picture's
  // name for it. Until the content pass of 2026-12-03 a fourth sentence took the verdict
  // back to the assumption's words ("The rest of the trace is not one more fresh
  // continuation."); the picture draws that (the copy that asks "one more?" is struck out
  // as the verdict arrives) and the presenter says it, so the screen no longer prints it.
  // Since the first cold read of the whole deck (2026-12-06) the first two are one sentence
  // in one row (REJECT_SEEN): "We cut our own traces this way too: the rest runs slightly
  // shorter than a fresh continuation with the same outcome." Until then they were two
  // sentences, a row each ("..., so we can test the assumption." and "The rest of the trace
  // runs slightly shorter ..."), and with the three rows of click 3 under them the caption
  // of that click was eight rows, the last one 20px over the footer. What the data show
  // arrives behind the colon when the picture shows it (.p2-c__shows). Since the user's ruling
  // of 2026-12-07 neither row is printed: the picture's bracket and the verdict say it.
  // Click 1's caption is the paper's sentence with its "this" written out: by then the
  // sentence it points back to (the entrance's, which names the assumption) has left the
  // screen. The paper's next sentence calls it "the assumption" ('r1.rejected'), and so
  // does this one. Since the content pass of 2026-12-03 it opens on "The usual cut" for the
  // paper's "The usual way of cutting a trace", and has "the final length" for "its final
  // length": the cut is the picture's word.
  // Since the third cold read of the script (2026-12-06) it is two sentences, a row each:
  // what the usual cut is, and then the paper's reason with what follows from it ("So ...,
  // and that breaks the assumption"). In one sentence of 25 words the verb stood before its
  // reason, and read out nobody held the first half until the second came (SPEC.md, section
  // 7.26). The paper's sentence has to be exactly its three parts: where the usual cut is
  // set, that this breaks the assumption, and why.
  // Since the re-score of 2026-12-07 it is three sentences, a row each: the reader of that
  // day could not say why a cut that depends on the final length breaks an assumption about
  // the rest of the trace. The step between the two is the extended draft's
  // ('p2.cut_leaks'): "so the prefix carries information about its own remainder that a
  // fresh continuation from the same prefix does not share". The second row ends on its
  // first half, behind a colon ("its own rest": the picture's word for the remainder, "the
  // rest"), and the third opens on its second half and closes on the verdict, so the order
  // is that of cause and effect: the cut, what the prefix then carries, what a fresh
  // continuation lacks, the assumption broken. The picture has the instance beside the
  // ending since the click's first beat: "cut halfway, so the rest is as long as the
  // prefix", and under it fresh continuations of "any length". The third row stands in the
  // caption's row 5, which is free on this click (the block goes on the next).
  const CUT_SAYS = (() => {
    const [said, opens, points, why, named] = [t('r1.cut_breaks'), 'The usual way of cutting a trace, at a fraction of its final length', ', breaks this, because ', 'the cut point depends on how long the trace will run', 'the assumption'];
    if (said !== `${opens}${points}${why}.` || !t('r1.rejected').includes(named)) throw Deck.fail('part 2: r1.cut_breaks is no longer the usual way of cutting a trace, at a fraction of its final length, which "breaks this, because the cut point depends on how long the trace will run", or the paper no longer calls "this" "the assumption"');
    const [carries, whose, lacks] = ['the prefix carries information about its own ', 'remainder', 'a fresh continuation from the same prefix does not share'];
    if (t('p2.cut_leaks') !== `${capital(why)}, so ${carries}${whose} that ${lacks}.`) throw Deck.fail('part 2: p2.cut_leaks is no longer the extended draft’s sentence on what a cut that depends on the final length does: "so the prefix carries information about its own remainder that a fresh continuation from the same prefix does not share"');
    // One row since the user's ruling of 2026-12-07 (until then three: the cut, what the
    // prefix then carries, and what a fresh continuation lacks). Since the user's rulings of
    // 2026-12-08 on what is memorized (SPEC.md, section 7.42) two rows, the script's two
    // sentences on the cut, read as they stand: where the usual cut is set, and what a cut
    // set by the final length tells of the rest (the paper's "the cut point depends on how
    // long the trace will run", in the script's words). Until then the row was "Cuts are
    // placed by the trace’s final length, so the rest need not behave like a fresh
    // continuation.", which the script did not say.
    return Object.freeze([
      'But traces are usually cut at a fixed fraction of their length, for example halfway.',
      'A long trace gets cut later, so the cut itself already tells us something about the rest.',
    ]);
  })();
  // The entrance's caption is the paper's sentence without "what we call" (the term stands
  // in bold) and with its subject introduced: the paper's sentence opens on "The bound", and
  // every slide up to this one, the head's question over this caption included, has called
  // the thing a ceiling. So the caption says that the ceiling is a bound, in the fewest
  // words that keep the paper's verb: "The ceiling is a bound that needs ...". After it,
  // "the bound" (click 3, the paper's sentence) and the title's verdict, "is a real bound
  // only under a condition" (the last click), speak of something the slide has named. Until
  // the second cold read of the script (2026-12-06) the caption opened on "The bound needs",
  // a new word without a link to the old one (SPEC.md, section 7.25).
  const NEEDS_SAYS = (() => {
    const [said, ours, opens, links] = [t('r1.needs'), 'what we call ', 'The bound needs ', 'The ceiling is a bound that needs '];
    if (!said.includes(`${ours}${t('r1.assumption')}`)) throw Deck.fail('part 2: r1.needs no longer introduces the fresh-remainder assumption as slide 9 prints it');
    if (!said.startsWith(opens) || !RESULT_SET[0].head.startsWith('The ceiling is a real bound')) throw Deck.fail('part 2: r1.needs no longer opens on "The bound needs", or the paper no longer calls the ceiling a bound in the title of result 1, which the entrance of slide 9 puts in one sentence');
    return said.replace(ours, '').replace(opens, links);
  })();
  // Until the user's ruling of 2026-12-07 the caption of the held-out continuation ended on
  // the two questions ("Not “will this particular run follow the hint?” but “has the model
  // already committed at this point?”"); it ends on "a different question than the trace's
  // own outcome" now.
  // The caption is built up and not replaced. Until the fifth cold read of 2026-12-04 every
  // click took the caption of the click before away, and on the last frame nothing said
  // what the condition is, or that the data reject it. So the result's two statements
  // stand as two marked blocks, each kept from the click that brings it to the last one:
  //   - the condition: the paper's sentence on the assumption, set in two rows at its
  //     colon (the name, then what it asks), and behind what it asks the verdict of the
  //     data. Since the second cold read of the revised deck (2026-12-07) the verdict
  //     lands there on a click of its own (click 4), in bold and at full strength while
  //     every other line of the caption has stepped back, and it never changes its place:
  //     behind the sentence that states the condition, it says what became of the
  //     condition. (Until the first cold read of the script, 2026-12-06, it arrived there
  //     in the same click as its evidence, at the end of a row that had stepped back and
  //     over the rows it follows from; SPEC.md, section 7.24. From then to 2026-12-07 it
  //     stood behind or under the evidence, in the rows of that click, and went to this
  //     place two or three clicks later; sections 7.26, 7.27 and 7.30. Behind the row of
  //     the gap it ran past the stage in a wide face.) On the last click a tag names the
  //     block as what the title's verdict speaks of (NAMED).
  //   - the fix: the paper's sentence on the held-out continuation (click 5), and under
  //     it what that label costs, with the two questions (click 6). It carries a block's
  //     mark since the third cold read of the revised deck (2026-12-07); until then the
  //     second marked block was the paper's sentence on a small K with the setting of
  //     Jia et al., which is slide 10's entrance now.
  // A block steps back when the next click's sentence arrives (CA.past) and is whole on the
  // last click. The sentences of clicks 1 to 3 stand under the first block (rows 3 and 4;
  // click 1's three in rows 3 to 5).
  // Those of click 1 go with their click; those of clicks 2 and 3 stay to the end, stepped
  // back, and the second block stands under them, in rows 5 to 7: the last two under the
  // stage, in the cue row, which this slide leaves empty (BLEEDS; slide 11's practice
  // stands there too). The data's verdict closes the first block, in its third row since
  // the second cold read of 2026-12-08 (behind its second row until then; parts/part2.css),
  // and since the third cold read of that day with why the ceiling then fails behind it and
  // what that means for the ceiling in a fourth row; the fix has rows 5 to 7 (REJECTED).
  // Until the user's ruling of 2026-12-07 two more clicks gave the evidence in words: our
  // own cut is the usual one and the rest runs slightly shorter than a fresh continuation
  // ('p2.rest_shorter'), and by how much (the share 0.476 against the 0.5 the assumption
  // implies, 'p2.rest_gap'). The picture's bracket ("shorter") shows it, on the verdict's
  // click.
  const NEEDS_ROWS = bold(NEEDS_SAYS, t('r1.assumption').replace(/^the /, '')).split(/(?<=:) /);
  if (NEEDS_ROWS.length !== 2) throw Deck.fail('part 2: r1.needs no longer has one colon, between the assumption’s name and what it asks, to be set in two rows at');
  const NAMED = 'the condition';
  if (!RESULT_SET[0].head.endsWith(NAMED.replace(/^the /, 'a '))) throw Deck.fail('part 2: the title of slide 9 no longer ends on the condition that its caption names');
  // What marks the caption's two blocks, at the left of each block's first row: a small
  // square in the color of a result, drawn by parts/part2.css, and no digit. Until the
  // second cold read of the revised deck (2026-12-07) the blocks were numbered 1 and 2, and
  // under a head that says "Result 1 of 5" the "2" was read as result 2.
  const MARK = '<i class="p2-c__n"></i>';
  // The block that stands under the stage on purpose, and says so to the lint (data-bleed).
  const BLEEDS = 'held';
  const underStage = (html) => {
    const block = `data-says="${BLEEDS}"`;
    if (html.split(block).length !== 2) throw Deck.fail(`part 2: the caption of slide 9 no longer has one block "${BLEEDS}" to set under the stage`);
    return html.replace(block, `${block} data-bleed`);
  };
  // Since the user's rulings of 2026-12-08 on what is memorized (SPEC.md, section 7.42):
  // click 1's two rows go on click 2; on click 3 the fix takes rows 3 to 5 (rows 5 to 7
  // since the third cold read of that day), opening on the
  // script's two sentences on what a held-out continuation is. Until then click 1's row
  // stayed, stepped back, to the last click, and the fix had rows 4 and 5. What the data
  // show is the picture's bracket, in the script's sentence (CA.shorter); for a few hours of
  // that day it was the caption's row 3 on click 2, under the verdict it leads to.
  // What a held-out label costs is the paper's sentence ('r1.heldout_cost', "it answers a
  // different question than the trace's own outcome") in the script's words since the cold
  // read of 2026-12-08: its "it" now names the label, and a label is compared with a label,
  // not a question with an outcome.
  const HELD_COST = 'But a held-out label asks a different question from the run’s own outcome.';
  if (!HELD_COST.endsWith(`run’s ${LABELS.own.chip}.`)) throw Deck.fail(`part 2: the line of slide 9 on what a held-out label costs no longer ends on the chip of the other label, "${LABELS.own.chip}"`);
  // The data's verdict and what it means for the ceiling, the first block's rows 3 and 4
  // since the third cold read of 2026-12-08 (SPEC.md, section 7.42): row 3 is the short
  // paper's verdict ('r1.rejected'), in bold, and behind it why the ceiling then fails, the
  // extended draft's step from the cut to the assumption ('p2.cut_leaks', "the prefix
  // carries information about its own remainder that a fresh continuation from the same
  // prefix does not share") said of the shares, which average fresh continuations: "The
  // shares miss what the prefix reveals about the rest." (the picture's "the rest" for the
  // remainder; "share" is the deck's noun, so not its verb; "information about the rest
  // that the shares miss" let "that the shares miss" be read as part of "the rest");
  // row 4 is the draft's conclusion ('p2.need_not_bound', "So against the trace's own
  // outcome $\Uinf$ need not bound readers.") in the deck's words: "each run's own outcome",
  // as slide 10 says the label, "the ceiling" for the limit of the resampling AUROC, and "a
  // reader may score above" it for "need not bound readers", a possibility as in the draft,
  // not a finding that one does. Until then the verdict and the conclusion were one
  // sentence in row 3, "Our data reject the assumption, so against each run’s own outcome
  // the ceiling need not bound readers.", and three cold reads in a row could not say why
  // the ceiling fails with the assumption ("bound readers" was read as an adjective and a
  // noun). Before the second cold read of that day the verdict stopped at "Our data reject
  // the assumption.", behind the block's second row.
  const REJECTED = (() => {
    const [verdict, prefix, carries, remainder, follows] = [t('r1.rejected'), 'the prefix', ' carries information about ', 'its own remainder that a fresh continuation from the same prefix does not share', 'need not bound readers.'];
    if (!verdict.endsWith('the assumption.') || !t('p2.cut_leaks').includes(`, so ${prefix}${carries}${remainder}.`) || t('p2.need_not_bound') !== `So against the trace’s ${LABELS.own.chip} the limit of the resampling AUROC ${follows}`) throw Deck.fail('part 2: the paper no longer rejects "the assumption", or the extended draft no longer says that the prefix carries information about its own remainder that a fresh continuation does not share, or that against the trace’s own outcome the limit of the resampling AUROC need not bound readers, which slide 9 says behind its verdict');
    return Object.freeze({
      verdict,
      why: `The shares miss what ${prefix} reveals about the rest.`,
      follows: `So against each run’s ${LABELS.own.chip}, a reader may score above the ceiling.`,
    });
  })();
  const CEILING_SAYS = Object.freeze({
    needs: [`${MARK}${NEEDS_ROWS[0]}<span class="p2-c__named">← ${NAMED}</span>`, NEEDS_ROWS[1], `<span class="p2-c__verdict">${REJECTED.verdict}</span> <span class="p2-c__why">${REJECTED.why}</span>`, REJECTED.follows],
    cut: CUT_SAYS,
    held: [`${MARK}There is a fix. Set one continuation aside, and use its ending as the label.`, bold(t('r1.heldout'), LABELS.held.chip), HELD_COST],
  });
  // The question each label answers, beside its chip (click 3): the paper's for the trace's
  // own outcome ('label.own_asks', slide 6's line until the user's rulings of 2026-12-08),
  // and for a held-out continuation the paper's "has the model already committed at this
  // point?" ('label.held_asks') with its point named, the cut, and since the user's ruling
  // after the third cold read of 2026-12-08 with what the model commits to, an answer (the
  // paper's "has committed to the hinted answer", sections_v2/05_alarm.tex:6; "committed at
  // the cut?" until then). The script reads each beside
  // its chip, "The run's own outcome asks: ... A held-out label asks: ..." (since the cold
  // read of 2026-12-08; one sentence until then, "Instead of asking ..., it asks ...", and
  // before the user's rulings of that day "has the model already made up its mind at the
  // cut?"; "made up" may not stand on a slide, tools/selftest.mjs).
  const LABEL_ASKS = Object.freeze({ own: capital(LABELS.own.asks), held: capital(LABELS.held.asks.replace(/committed at this point\?$/, 'committed to an answer at the cut?')) });
  if (!LABEL_ASKS.held.endsWith('already committed to an answer at the cut?')) throw Deck.fail('part 2: the paper no longer asks of a held-out continuation whether the model has already committed at this point, which slide 9 says of the cut');

  Deck.register({
    id: 'p2-ceiling',
    part: PART,
    kicker: KICK_RESULTS,
    // The paper's bold sentence, its verdict held back to the last click.
    title: kit.verdictTitle(1, 'The ceiling'),
    cues: [],
    // Jia et al. is cited for the ceiling that the head asks about. That paper was not
    // opened for the deck.
    // The extended draft for what click 2 says of our own cut and of what the data show, and
    // for the size of that (click 3) ('p2.same_cut', 'p2.rest_shorter', 'p2.rest_gap'), for
    // the step between the cut and the assumption (click 1, and on click 2 why the ceiling
    // fails with the assumption, 'p2.cut_leaks'), and for what the verdict means for the
    // ceiling (click 2, 'p2.need_not_bound').
    // Its place is given as the section, which holds both (Sec. 4 and its 4.2).
    cite: [{ src: 'course', where: 'Results 1; Conclusion' }, { src: 'paper', where: 'Sec. 4' }, { src: 'jia2026' }],
    html: `
      <div class="dk-res p2-c">
        ${kit.resultTop(1)}
        <div class="dk-res__picture">
          ${ceilingArt()}
          ${[['own', CA.ownDot - 8, CA.row - 36 - 8], ['held', HELD.ex + CA.chipGap, HELD.y]].map(([key, x, y]) => `
          <p class="p2-c__label" data-label="${key}" style="left:${x}px;top:${y - CA.chipH / 2}px"><span class="dk-chip"${key === 'held' ? ' data-tone="hidden"' : ''}>${LABELS[key].chip}</span><span class="p2-c__asks">${LABEL_ASKS[key]}</span></p>`).join('')}
        </div>
        ${underStage(resultSays(CEILING_SAYS))}
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      if (!/a different question than the trace.s own outcome/.test(fact('r1.heldout_cost').text) || !/a different question from the run.s own outcome/.test(HELD_COST)) throw new Error('the paper no longer says what slide 9 has to keep on screen, or the slide no longer says it');
      if (!/at a fraction of its final length/.test(fact('r1.cut_breaks').text) || !/one more fresh continuation/.test(fact('r1.needs').text) || RESULT_SET[0].showsPractice) throw new Error('the facts on the fresh-remainder assumption no longer say what slide 9 draws');
      // Click 2: our cut is the usual one, and the data show a shorter rest of the trace.
      if (!/halfway point/.test(fact('data.halfway').text) || !/defined the same way, so we can test M directly/.test(fact('p2.same_cut').text) || !/slightly shorter than a fresh continuation with the same outcome/.test(fact('p2.rest_shorter').text)) throw new Error('the extended draft no longer says what click 2 of slide 9 says of our cut and of our data');
      const fanA = ctx.q('[data-fan="ceiling-a"]');
      const lane = (id) => kit.fanLane(fanA, id);
      const dotOf = (id) => lane(id).querySelector('.dk-fan__dot');
      const freshLanes = CA.fresh.map((f) => lane(f.id));
      const label = (key) => `.p2-c__label[data-label="${key}"]`;
      // The verdict is the paper's sentence, and click 1's note still says how we cut.
      if (!CEILING_SAYS.needs[2].startsWith(`<span class="p2-c__verdict">${fact('r1.rejected').text}</span> `) || !/^cut halfway/.test(CA.fixed[0])) throw new Error('slide 9 no longer shows the paper’s verdict on the assumption, or how our traces are cut');
      // The fresh continuations of the other outcome than the copy's, which step back while
      // the data are read (click 2); what clicks 1 and 2 leave on the picture, which steps
      // back when the label arrives (click 3); the picture as a whole, with the two chips
      // that stand over it, which steps back on the last click.
      const others = CA.fresh.filter((f) => !f.follows).map((f) => lane(f.id));
      const proof = [lane('ghost'), ...ctx.qa('.p2-c__more, .p2-c__no, .p2-c__link, .p2-c__short, .p2-c__fixed, .p2-c__open')];
      const left = ctx.qa('.p2-c__a, .p2-c__label');
      // The caption's first block, which stays: the assumption in its two rows, the data's
      // verdict with why the ceiling then fails (row 3), and what follows for the ceiling
      // (row 4).
      const line = (key, i) => `[data-says-line="${key}:${i}"]`;
      const condition = ctx.qa(`${line('needs', 0)}, ${line('needs', 1)}`);
      const rejected = ctx.q(line('needs', 2));
      const follows = ctx.q(line('needs', 3));
      const kept = [...condition, rejected, follows];

      // Enter: the trace as written, four fresh continuations, and what the assumption asks.
      const enter = ctx.step({ label: 'result 1 of 5: the ceiling is a bound that needs the fresh-remainder assumption' });
      kit.enterResult(enter);
      kit.say(enter, 'needs', [300, 300]);
      enter.tween('.p2-shot__cut, .p2-c__end', { scale: [1, 1] }, { dur: 0 });
      enter.tween(dotOf('ghost'), { scale: [1, 1] }, { dur: 0 });
      enter.tween('.p2-shot__prefix, .p2-shot__name:not(.is-rest)', { opacity: [0, 1] }, { at: 500 });
      enter.tween('.p2-shot__cut', { opacity: [0, 1] }, { at: 800 });
      enter.tween('.p2-c__rest, .p2-c__end, .p2-shot__name.is-rest', { opacity: [0, 1] }, { at: 1100 });
      // The key of the dots arrives with the first dot, the trace's own ending.
      enter.tween('.p2-c__key', { opacity: [0, 1] }, { at: 1100 });
      freshLanes.forEach((el, i) => kit.fanDraw(enter, el, { at: 1800 + i * 250 }));
      enter.tween('.p2-c__fresh', { opacity: [0, 1] }, { at: 2000 });
      enter.tween(lane('ghost'), { opacity: [0, 1] }, { at: 3300, dur: dur.micro });
      const drop = enter.signal({ at: 3500, dur: dur.move, ease: 'inOut' });
      // Where the copy has come from stays drawn: a guide from the trace's end to the
      // copy's, which ends under it; it grows behind the copy as that comes down (the
      // paint below). Without it the lane beside "one more?" was one more dashed lane, and
      // nothing said that it is the rest of the trace drawn again.
      enter.tween('.p2-c__link', { opacity: [0, 1] }, { at: 3500, dur: dur.micro });
      enter.tween('.p2-c__more', kit.POP, { at: 4300, dur: dur.enter, ease: 'back' });
      enter.hold(300);

      // Click 1: the usual cut. The cut lands a beat; an outline of the prefix travels onto
      // the rest of the trace, fits and goes; the note says what that means; then the
      // endings of the fresh continuations land a beat, one after the other: any length.
      const cut = ctx.step({ label: 'the usual cut breaks the assumption' });
      const [fits, noted, any] = [1900, 2100, 3000];
      cut.tween(condition, { opacity: [1, CA.past] }, { dur: dur.enter });
      kit.say(cut, 'cut', [300, any + 800]);
      cut.tween('.p2-shot__cut', { scale: [1.5, 1] }, { at: 500, dur: dur.enter });
      cut.tween('.p2-c__same', { opacity: [0, 1] }, { at: 900, dur: dur.micro });
      cut.tween('.p2-c__same', { x: [0, CA.restX - SHOT.prefixX] }, { at: fits - dur.move, dur: dur.move, ease: 'inOut' });
      cut.tween('.p2-c__same', { opacity: [1, 0] }, { at: fits + 500, dur: dur.enter });
      cut.tween('.p2-c__fixed', { opacity: [0, 1] }, { at: noted });
      freshLanes.forEach((el, i) => cut.tween(el.querySelector('.dk-fan__dot'), { scale: [1.7, 1] }, { at: any + i * 180, dur: dur.enter }));
      cut.tween('.p2-c__open', { opacity: [0, 1] }, { at: any + 200 });
      cut.hold(400);

      // Click 2: the data's verdict (since the user's ruling of 2026-12-07 one click; three
      // until then: what the data show, by how much, and the verdict). The copy and the
      // fresh continuations under it that have its outcome (all end red) land a beat, the
      // fresh continuations of the other outcome step back, and from the copy's end the
      // guide runs on down to a bracket over the stretch by which the nearest runs on
      // ("shorter"; the stretch is made up). Then the copy, which asks "one more?", is
      // struck out as the verdict lands behind the sentence that states the condition,
      // where it stays to the last click; the line of the cut steps back. The bracket's
      // words say what is seen (CA.shorter), over the verdict: the caption has no row of
      // its own for it since the cold read of 2026-12-08.
      const reject = ctx.step({ label: 'our data reject the assumption' });
      const seen = 300;
      const struck = seen + 1200;
      reject.tween('[data-says="cut"]', { opacity: [1, 0] }, { at: seen, dur: dur.micro });
      reject.tween(others, { opacity: [1, CA.aside] }, { at: seen, dur: dur.enter });
      reject.tween([dotOf('ghost'), ...SAME.map((f) => dotOf(f.id))], { scale: [1.6, 1] }, { at: seen, dur: dur.enter });
      reject.tween('.p2-c__short', { opacity: [0, 1] }, { at: seen + dur.micro, dur: dur.enter });
      // The verdict pops in its words alone: the row's rule at the left stays the size of
      // the rules of the rows over it (a row of its own since the second cold read of
      // 2026-12-08; until then the verdict stood behind row 2 without a rule). Why the
      // ceiling then fails follows it in the same row, and what that means for the ceiling
      // in the row under it, each when the verdict has been read (since the third cold
      // read of that day).
      reject.tween(rejected, { opacity: [0, 1] }, { at: struck, dur: dur.enter, ease: 'back' });
      reject.tween(rejected.querySelector('.p2-c__verdict'), { scale: [1.3, 1] }, { at: struck, dur: dur.enter, ease: 'back' });
      reject.tween(rejected.querySelector('.p2-c__why'), { opacity: [0, 1] }, { at: struck + 1000, dur: dur.enter });
      reject.tween(follows, { opacity: [0, 1] }, { at: struck + 1800, dur: dur.enter });
      reject.tween('.p2-c__no', { opacity: [0, 1], scale: [2.4, 1] }, { at: struck, dur: dur.enter });
      reject.cls(lane('ghost'), 'p2-is-off', { at: struck });
      reject.hold(400);

      // Click 3: a fresh continuation is held out as the label, and what that label costs
      // ("But a held-out label asks a different question ...", HELD_COST; a click of its own
      // until the user's ruling of 2026-12-07). What clicks 1 to 4 left
      // steps back and the two of the other outcome are whole again; the trace's own
      // ending gets its chip and, around the ending itself, a ring in the chip's color
      // that stays (.p2-c__own); a ring in the color of the continuations goes down the
      // endings of the fresh continuations, one after the other, and stays on the one that
      // is held out, whose chip then names it. (Until the fifth cold read of 2026-12-04
      // the trace's ending had no ring: for a second the one chip on screen, "own
      // outcome", stood near a ring around a fresh continuation's ending.)
      const held = ctx.step({ label: 'a held-out continuation as the label: a bound by construction' });
      const picks = [900, ...CA.fresh.slice(1).map((f, i) => 1300 + i * 350)];
      const picked = picks[picks.length - 1] + 250;
      // The fix takes rows 5 to 7: what a held-out continuation is, the paper's sentence on
      // it with its chip, and what it costs; the verdict and the two sentences on what it
      // means for the ceiling step back (the first block's rows 3 and 4). Each chip has the
      // question its label answers beside it (LABEL_ASKS).
      kit.say(held, 'held', [300, picked + 100, picked + 900]);
      held.tween([rejected, follows], { opacity: [1, CA.past] }, { dur: dur.enter });
      held.tween(proof, { opacity: [1, CA.past] }, { dur: dur.enter });
      held.tween(others, { opacity: [CA.aside, 1] }, { dur: dur.enter });
      held.show(label('own'), { at: 400, rise: 0 });
      held.tween('.p2-c__own', { opacity: [0, 1], 'attr:r': [CA.ring + 10, CA.ring] }, { at: 400, dur: dur.enter });
      held.tween('.p2-c__pick', { opacity: [0, 1] }, { at: picks[0], dur: dur.micro });
      CA.fresh.slice(1).forEach((f, i) => held.tween('.p2-c__pick', { 'attr:cx': [CA.fresh[i].ex, f.ex], 'attr:cy': [CA.fresh[i].y, f.y] }, { at: picks[i + 1], dur: 250, ease: 'inOut' }));
      held.tween(dotOf(CA.held), { scale: [1.7, 1] }, { at: picked, dur: dur.enter });
      held.show(label('held'), { at: picked + 100, rise: 0 });
      held.hold(400);

      // Click 4: the answer, which no step before has shown. The title gets its verdict;
      // the caption's first block returns whole (the condition, and behind it the data's
      // verdict) and is named as the condition that the title's verdict speaks of; the
      // second block, the fix, stays as it stands. The picture of the evidence steps back
      // as one (what had stepped back at click 5 is level with the rest of it again). No
      // recommendation (kit.conclude would bring one): result 2 ends on the practice that
      // both results lead to. (Until the third cold read of the revised deck, 2026-12-07,
      // three clicks stood here: a small K, the monitor of the recent work above their
      // ceiling estimate, and the answer with a second half on a small-K estimate. The
      // first two open slide 10.)
      const ends = ctx.step({ label: 'the answer: a real bound only under a condition, the fresh-remainder assumption; our data reject it' });
      revealTitle(ctx, ends, 0);
      ends.tween(left, { opacity: [1, CA.back] }, { dur: dur.enter });
      ends.tween(proof, { opacity: [CA.past, 1] }, { dur: dur.enter });
      ends.tween(kept, { opacity: [CA.past, 1] }, { dur: dur.enter });
      ends.tween('.p2-c__named', { opacity: [0, 1] }, { at: 300, dur: dur.enter });
      ends.hold(dur.enter);

      // The lane that travels: the copy of the rest of the trace comes down among the
      // fresh continuations (entrance), and the guide grows behind it.
      const link = ctx.q('.p2-c__link');
      ctx.paint(() => {
        kit.fanMove(lane('ghost'), util.lerp(CA.row, CA.slot, drop()));
        link.setAttribute('d', `M${CA.ownDot} ${CA.row + 14} V${round3(Math.max(CA.row + 14, util.lerp(CA.row, CA.slot, drop()) - 14))}`);
      });
    },
  });

  // ---------------------------------------------------------------- slide 10: result 2, the resampling AUROC keeps rising with K
  // Built up like result 1 (the user's ruling of 2026-12-04): the question first, the
  // evidence a click at a time, the verdict of the title with the answer (K_TITLE: "The
  // resampling AUROC", then "keeps rising with K").
  // Since the third cold read of the revised deck (2026-12-07) the slide opens on what the
  // paper says of a small K, which closed slide 9 until then, as the lead-in to result 2.
  // Entrance: the paper's sentence in the caption ("Even when the assumption holds, an
  // estimate from a small K is biased low, so a reader can score above it."), and on the
  // AUROC axis the ceiling estimate of the one setting of Jia et al. that the paper names:
  // a line with its tag, then what lies higher over it, as words without a line ("at
  // large K, the value is higher"), and the reason beside an arrow from the one up to the other
  // (a noisy share).
  // Click 1 (wow 2a): their own monitor. Everything but the estimate's line and the monitor
  // steps far back for this one click (the user's ruling of 2026-12-04: where the talk
  // peaks, the rest of the slide gives way and returns with the next click). The monitor
  // shows inside the plot, under the line, with its name; it comes up to the line, touches
  // it, stops for a tenth of a second, and goes through: a ripple spreads from where it
  // crosses and the line glows there for a moment. When it has landed above the line, the
  // paper's sentence on the setting arrives in the caption, at full strength: what the
  // picture has just shown, said.
  // Click 2: our own data. The head and the axis return and the marks of the recent work
  // go (they are their numbers, of another task and other models: the two are never on
  // the axis together), while at the left the prefix, its cut and two continuations
  // arrive, the K = 2 of our own data. The plot stands empty for a beat, and then our own
  // estimate arrives as what it is, the first point of a curve: a point over the tick
  // K = 2, with the curve's tag left of its value, "resampling AUROC", and from the point
  // a dashed level to the right, the ceiling that this K gives. It is not their line that
  // moves: theirs was whole, ran from the axis and had its tag under its left end; ours is
  // dashed, starts at a point over the K axis and has its words under its right end ("our
  // estimate at K = 2", K_LEVEL). The tag at its left belongs to the curve, the thing the
  // slide's practice asks to report, and stays at the curve's first point.
  // In the plot's lower left corner a chip says which label our curve is scored against
  // (the trace's own outcome, as the extended draft says of this table), and over it that
  // the pairs are formed within each question: the slide's practice asks for the label,
  // and result 4 will ask which of the two AUROCs a number is. Over those two rows, a third
  // says whose data these are (K_WHOSE): our task, not the setting of Jia et al. whose
  // line stood on this axis a click ago.
  // Clicks 3 to 5: each doubles K: the fan gets as many lanes again, the readout beside
  // the fan counts K, and the curve climbs to the paper's value, with a glow on the
  // stretch that is being drawn and on nothing else, gone soon after the point has landed;
  // a point stays. The level of K = 2 stays where it is, amber, while the curve climbs
  // past it. At K = 16 (wow 2b) the last doubling's rise is printed, and the step ends
  // there.
  // Click 6, "so what" (the user's ruling of 2026-12-06; SPEC.md, section 7.29): an amber
  // copy of the level climbs from K = 2 through the levels of 4 and 8 to that of 16, where
  // it rests, named "at K = 16"; from its right end a dashed arrow points up to a "?": past
  // 16 this curve has no point, and no level is drawn for what lies there. The level of
  // K = 2 turns gray and keeps its words; the caption says what follows. The slide says
  // nothing about what was or was not drawn past 16.
  // Click 7 is the answer: the title's verdict, and the answer to the paper's first
  // question, "RQ1", which closes Part 2. Click 8, the last: the practice.
  // The four values are the paper's table (Results 2); which lanes end red is made up.

  // The one setting of Jia et al. on the AUROC axis (the entrance and click 1; on slide 9
  // until the third cold read of the revised deck, 2026-12-07, hence the names .p2-c__).
  // `glossX`, `glossTop`, `glossOpen`, `glossRows`: the arrow's tail with its dashed opening
  // and its two rows, that of the large-K value (larger, the second thing on the axis beside
  // the estimate) and the reason's, each with the height of its baseline under glossTop.
  // `r` is the monitor's dot. `wentRow`: how far under the monitor's name its verb stands
  // (JIA_ROSE), between the name and the line. `away`: how far everything but the line and
  // the monitor steps back while the monitor goes through (far back and still there, so
  // that the head "Result 2 of 5" is on screen at the end of every step and returns
  // without a jump). `x`: where the monitor rises, between the end of the line's tag and the
  // K before the line's value, clear of both in a wide face too (Verdana: 18 px and 21 px
  // from the dot; 1480 until the K came, 2026-12-07).
  const JIA = Object.freeze({ x: 1464, r: 11, ceiling: shotY(v('r1.jia_ceiling')), monitor: shotY(v('r1.jia_monitor')), glossX: 1056, glossTop: 100, glossOpen: 44, glossRows: Object.freeze([20, 58]), wentRow: 30, away: 0.14 });
  // The arrow that says what "biased low" means and where it comes from (JIA_WHY), their
  // ceiling line, and their own monitor above it, with its trail. The line's tag names them
  // (JIA_TAG: "recent work’s"), so "their own monitor" has its owner in the picture and
  // not only in the caption. What belongs to the crossing alone: the glow on the line where
  // the monitor goes through, the two rings of the ripple and the monitor's own halo, all
  // of which have gone when the monitor has landed.
  // Why the estimate is too low: slide 8 called the share from few continuations "a noisy
  // reading of the prefix", and the extended draft gives that as the reason
  // ('p2.noise_lowers': because the share is a noisy reading, the resampling AUROC lies at
  // or below its limit in expectation, less so as K grows). The line on the axis is an
  // estimate from few continuations, and its tag says so; what a monitor rises above is
  // that estimate. The two are two things on the axis, and the picture has to keep them
  // apart: the row of what lies higher is the larger of the two (.p2-c__real, with the
  // dashed end of the arrow) and stands before the reason and the monitor. Since the second
  // cold read of the revised deck (2026-12-07) the arrow points up, from the estimate's
  // line to the row over it, and that row reads "at large K, the value is higher" (JIA_WHY): an arrow that
  // came down onto 0.78 read as a fall, and "the real ceiling" named something that need
  // not exist once the data have rejected the assumption (slide 9). What lies higher is
  // the value the estimate approaches as K grows, the draft's "limit". The arrow ends
  // dashed: no height is claimed for that value.
  // One row since the user's ruling of 2026-12-07: "a noisy share lowers the estimate, on
  // average" leaned on slide 8's share of two, which went with that ruling. A sentence since
  // the cold read of 2026-12-08, "at large K, the value is higher" (it was "the large-K
  // value: higher", a label and a word behind a colon).
  const JIA_WHY = Object.freeze(['at large K, the value is higher']);
  // The tag names whose estimate the line is, in the words that slides 3 and 8 and the
  // caption have for Jia et al.: "the recent work". Their paper stands in the footer (an
  // author citation cannot be read out, the user's ruling of 2026-12-06). The tag arrives
  // one click before the caption's sentence that names the recent work, so it names its
  // owner itself, and not "their" (SPEC.md, section 7.25). A tag has no article ("recent
  // work’s", as slides 3 and 8 say "recent work"): with one, in a wide fallback face
  // (Verdana), the tag's end ran into the trail of the monitor that rises through the line.
  const JIA_OWNER = 'the recent work';
  const JIA_ESTIMATE = 'ceiling estimate';
  const JIA_TAG = `${JIA_OWNER.replace(/^the /, '')}’s ${JIA_ESTIMATE}`;
  // What the monitor does to that line, under its name and in its color, from the instant
  // its middle is on the line: the marks read as "recent work’s own monitor rises above it",
  // over the line of the recent work's ceiling estimate, with the two values beside them
  // ("goes through" until the second cold read of the script, 2026-12-06, which was heard as
  // "passes by"; SPEC.md, section 7.25). Since the cold read of 2026-12-08 the name says
  // whose monitor it is as the line's tag does (JIA_TAG), and the verb has its object: the
  // marks read "their own monitor rises above" until then, with no plural for "their" and
  // nothing for "above".
  const JIA_WHO = `${JIA_OWNER.replace(/^the /, '')}’s own monitor`;
  const JIA_ROSE = 'rises above it';
  // The K of that estimate, before its value at the line's right end: "K = 4: 0.78" (since
  // the quick recheck after the third cold read of the revised deck, 2026-12-07; SPEC.md,
  // section 7.32). The caption says that an estimate from a small K is biased low, and
  // until then nothing on screen said which K the recent work's estimate is from. The
  // extended draft does ('p2.jia_k': their ceiling is the share of four continuations).
  // The K stands with the value, under the line's right end, where our own level has its
  // "at K = 2" two clicks later; behind the tag it reached the monitor's trail in a wide
  // face. In the tag's face (parts/part2.css, .p2-c__k), the value in the mono face.
  const JIA_K = (() => {
    if (v('p2.jia_k') !== 4 || !/the share of four continuations/.test(Deck.fact('p2.jia_k').file)) throw Deck.fail('part 2: the extended draft no longer says that the ceiling of Jia et al. is the share of four continuations, the K that slide 10 prints before their estimate');
    return `K = ${t('p2.jia_k')}`;
  })();
  const jiaMarks = () => `
        <g class="p2-c__gloss p2-c__real">
          <path class="p2-c__from" d="M${JIA.glossX} ${JIA.glossTop} v${JIA.glossOpen}"/>
          <text x="${JIA.glossX + 20}" y="${JIA.glossTop + JIA.glossRows[0]}">${JIA_WHY[0]}</text>
        </g>
        <g class="p2-c__gloss p2-c__why">
          <path d="M${JIA.glossX} ${JIA.ceiling - 12} V${JIA.glossTop + JIA.glossOpen} M${JIA.glossX - 9} ${JIA.glossTop + 12} l9 -12 l9 12"/>
        </g>
        <line class="p2-c__glow" x1="${JIA.x}" x2="${JIA.x}" y1="${JIA.ceiling}" y2="${JIA.ceiling}"/>
        ${kit.ceilingLine({ key: 'jia', x1: SHOT.x0, x2: SHOT.x1, y: JIA.ceiling, tag: JIA_TAG, value: `<tspan class="p2-c__k">${JIA_K}: </tspan>${t('r1.jia_ceiling')}`, under: true })}
        <line class="p2-c__trail" x1="${JIA.x}" x2="${JIA.x}" y1="${SHOT.bottom}" y2="${JIA.monitor}"/>
        <circle class="p2-c__ring" data-ring="0" cx="${JIA.x}" cy="${JIA.ceiling}" r="${JIA.r}"/>
        <circle class="p2-c__ring" data-ring="1" cx="${JIA.x}" cy="${JIA.ceiling}" r="${JIA.r}"/>
        <circle class="p2-c__halo" cx="${JIA.x}" cy="${JIA.monitor}" r="${JIA.r + 7}"/>
        <circle class="p2-c__monitor dk-draw__pop" cx="${JIA.x}" cy="${JIA.monitor}" r="${JIA.r}"/>
        <text class="p2-c__who dk-draw__end" x="${JIA.x - 28}" y="${JIA.monitor + 8}">${JIA_WHO}</text>
        <text class="p2-c__who p2-c__went dk-draw__end" x="${JIA.x - 28}" y="${JIA.monitor + 8 + JIA.wentRow}">${JIA_ROSE}</text>
        <text class="p2-c__beat dk-draw__num dk-draw__mid dk-draw__pop" x="${JIA.x}" y="${JIA.monitor - 24}">${t('r1.jia_monitor')}</text>`;
  // The verb for a reader that lands over an estimate, in the caption's two sentences:
  // "score above", for the paper's "beat" (since the cold read of 2026-12-07: the two
  // values differ by 0.03 and the paper gives no interval for that difference, and slide 13
  // says that differences of about 0.05 cannot be told apart, so "beats" read as a claim
  // that the talk itself takes back). The paper's own sentences keep their verb in the
  // facts ('r1.jia', 'r1.biased_low').
  const ABOVE = Object.freeze({ s: 'scores above', can: 'can score above' });
  // The entrance's caption: the paper's sentence on a small K with its first "it" written
  // out, "Even when the assumption holds" (the paper's "it" is the assumption: its sentence
  // before is "Our data reject the assumption."; slide 9 has just named it, and the words
  // take the room from result 1 to result 2). "so a reader can beat it" is "so a reader
  // can score above it" (ABOVE); there "it" is the estimate, the subject of its own
  // sentence.
  const LOW_SAYS = (() => {
    const [said, opens, named, ends] = [t('r1.biased_low'), 'Even when it holds, an estimate', 'the assumption', 'so a reader can beat it.'];
    if (!said.startsWith(opens) || !t('r1.rejected').endsWith(`${named}.`)) throw Deck.fail('part 2: r1.biased_low no longer opens on "Even when it holds", or the paper\'s sentence before it no longer ends on "the assumption"');
    if (!said.endsWith(ends)) throw Deck.fail('part 2: r1.biased_low no longer ends on "so a reader can beat it."');
    return said.replace(opens, opens.replace(' it ', ` ${named} `)).replace(ends, ends.replace('can beat', ABOVE.can));
  })();
  // Click 1's caption: the paper's sentence on Jia et al.'s setting, with their paper named
  // in words, "the recent work" (slides 3 and 8 call it "recent work"): whatever stands on
  // screen is read out, so the citation stands in the footer (the user's ruling of
  // 2026-12-06). It says what their monitor scores above in the words that end the line's
  // tag, "ceiling estimate" (JIA_ESTIMATE; the paper: "does beat their ceiling"). It arrives
  // when the monitor has landed above the line, and not before (SPEC.md, section 7.25).
  // Since the cold read of 2026-12-08 it says the two values, the monitor's first (the peak
  // of the click), and "its" for the paper's "their": "the recent work" is one, and "their"
  // had no plural to point to. Until then it left the values to the picture.
  const JIA_SAYS = (() => {
    const [said, cited, theirs, shown] = [t('r1.jia'), 'Jia et al. (2026)', 'their own monitor', ` does beat their ceiling (${t('r1.jia_monitor')} against ${t('r1.jia_ceiling')}).`];
    if (!said.includes(cited) || cited.replace(/[()]/g, '') !== Deck.sources.jia2026.short) throw Deck.fail('part 2: r1.jia no longer names Jia et al. (2026), whom slide 10 calls "the recent work" and cites in its footer');
    if (!said.endsWith(`${theirs}${shown}`) || JIA_TAG !== `recent work’s ${JIA_ESTIMATE}` || !JIA_OWNER.endsWith('recent work')) throw Deck.fail('part 2: r1.jia no longer ends on "their own monitor does beat their ceiling" and the two values that the picture of slide 10 prints, or the line is no longer tagged as recent work’s ceiling estimate, in the caption’s words for both');
    return `${said.slice(0, -(theirs.length + shown.length)).replace(cited, JIA_OWNER)}its own monitor ${ABOVE.s.replace(' above', ` ${t('r1.jia_monitor')}, above`)} its ${JIA_ESTIMATE} of ${t('r1.jia_ceiling')}.`;
  })();
  // The title. The paper's bold sentence is "The resampling score keeps rising with K"
  // ('r2.head'), and its next sentence names that score: "the resampling AUROC grows as we
  // draw more continuations" ('r2.grows'). The slide's title names it so too, "The
  // resampling AUROC keeps rising with K", since the third cold read of the revised deck
  // (2026-12-07): on slides 6 to 8 a "score" is what a reader gives one prefix, and the
  // share of continuations is a score of that kind, so "the resampling score" read as the
  // share; what rises with K is the AUROC of the shares (the curve's tag, the practice and
  // slide 8 all say "resampling AUROC"). The result's head in the motifs stays the
  // paper's, as on slides 11 and 12.
  const K_TITLE = (() => {
    const [scored, named, verdict] = ['The resampling score', 'the resampling AUROC', 'keeps rising with K'];
    if (RESULT_SET[1].head !== `${scored} ${verdict}` || !t('r2.grows').includes(`${named} grows as we draw more continuations`)) throw Deck.fail('part 2: the paper no longer says that the resampling score keeps rising with K, or no longer names that score the resampling AUROC in its next sentence, as the title of slide 10 does');
    return Object.freeze({ subject: capital(named), verdict });
  })();
  const KS = Object.freeze([2, 4, 8, 16]);
  const K_FACT = Object.freeze({ 2: 'k.u2', 4: 'k.u4', 8: 'k.u8', 16: 'k.u16' });
  // The four K stand left of the plot's right end, which is left to the stub past 16, and
  // right of the curve's tag, which stands left of the first point and says what the curve
  // is (K_TAG).
  const K_X = Object.freeze({ 2: 1320, 4: 1404, 8: 1488, 16: 1572 });
  // Past the last point: how far right of it the line that climbs ends (`stub`), and the
  // arrow that rises from that end, its foot `foot` px over the line and `rise` px long,
  // with the "?" right of its head.
  const K_PAST = Object.freeze({ stub: 56, foot: 10, rise: 44 });
  // `addsOver`: how far over the last point the last rise is printed, clear of the point.
  // The tag is the curve's: it ends `gap` left of the first value, on that value's line,
  // so that the first point stands over the space between the two and touches neither.
  // The tag names the curve as the practice of the last click does, "the resampling AUROC"
  // (slide 8 named it, on an axis named AUROC; the title's "resampling score" is the paper's
  // bold sentence). Until the fifth cold read of 2026-12-04 it was "our ceiling estimate",
  // a third name for one quantity on one slide. Without "our": with it the tag reaches
  // across the AUROC axis in Verdana (by 17 px), and the caption and the fan beside the
  // plot say whose data these are.
  const K_TAG = Object.freeze({ text: 'resampling AUROC', addsOver: 22, gap: 28 });
  // Whose data the curve is, under its tag: the slide's first two steps show Jia et al.'s
  // ceiling estimate on this axis, at 0.78, and two clicks in our first point lands on it at
  // 0.846. The two are not of one task or model and do not compare; until the sixth cold
  // read of 2026-12-04 only the script said so. The paper's words for the two: "the main
  // task" ('r2.grows') and "one setting of Jia et al." ('r1.jia'). The first of the three
  // rows in the plot's lower left corner.
  // Until the third cold read of the script (2026-12-06) the row said "not their setting":
  // on this slide nobody has been named whom "their" could be (the line that was theirs has
  // gone), so the row names the owner in slide 9's words (JIA_OWNER; SPEC.md, section 7.26).
  // Without "main" since the user's ruling of 2026-12-06: the talk shows one task, and "our
  // main task" promised a second one that no slide brings (SPEC.md, section 7.29). The
  // paper's sentence keeps its words ('r2.grows'); the row is the screen's own.
  const K_WHOSE = `our task, not ${JIA_OWNER}’s setting`;
  // The three rows: the last one `last` px over the K axis, as before, and the rows `pitch`
  // px apart, which is also how far the first stands under the line of the curve's tag (two
  // rows stood 40 px apart until the third came).
  const K_ROWS = Object.freeze({ last: 56, pitch: 36 });
  // The level as a line, in words (the user's ruling of 2026-12-06: the dashed level and
  // the "?" are explained in a few words or go; SPEC.md, section 7.29). `first`: the level
  // of K = 2, under its right end, from the entrance on; it stays there to the end and turns
  // gray when the amber line leaves it. `last`: what the amber line is once it has climbed
  // (click 6), left of its left end and on its level, where the plot is empty: the level
  // of the last K, in the words of the first without their subject. The words name whose
  // level it is, "our estimate": until the second cold read of the revised deck
  // (2026-12-07) they were "ceiling at K = 2" and "ceiling past K = 16", and the first was
  // taken for the K that the recent work used. The slide calls no level "the real ceiling"
  // (result 1: our data reject the assumption under which it would be one). `key` names the
  // line that climbs and `gap` is how far left of that line its words end; it stops at the
  // level of the last point, and what lies past it is the arrow's "?". The first level's
  // words stand in two rows under its right end, `rows` px apart (the pitch of the three
  // rows in the plot's corner, K_ROWS, so the second row stands on the line of the first of
  // those, right of where it ends): in one row they ran into the first value, "0.846", in a
  // wide face.
  const K_LEVEL = Object.freeze({ first: Object.freeze(['our estimate', `at K = ${KS[0]}`]), last: `at K = ${KS[KS.length - 1]}`, key: 'k-now', gap: 16, rows: K_ROWS.pitch });
  if (!t('r2.grows').startsWith('On the main task') || !t('r1.jia').startsWith('In one setting of Jia et al.')) throw Deck.fail('part 2: the note under the tag of slide 10’s curve says "our task, not the recent work’s setting", and the short paper no longer speaks of its main task or of one setting of Jia et al.');
  // The head's second question: what this result asks of the ceiling. Results 1 and 2
  // answer the paper's first question and both heads print it (motifs.results); with
  // nothing after it the two heads were the same line, and the fourth cold read of
  // 2026-12-03 could not say what result 2 asks. In the deck's words, in the word of the
  // tag of the recent work's line and of the entrance's caption ("estimate"). The paper's
  // question before it is the topic and is set fainter
  // (parts/part2.css), as on slide 12.
  const K_ASKS = 'How does the estimate change with K?';
  const kTop = () => kit.resultTop(2, `<span class="dk-result__ask p2-k__asks">${K_ASKS}</span>`);
  // Where each value stands from its point, [dx, dy] to the start of its baseline. The
  // points at 8 and 16 are close in height, and with every value below and to the right of
  // its point those two stood side by side, under the "?" of the stub, the last one past
  // the plot's right end. So a value stands under its point, clear of the curve's segment
  // that arrives there; the first one stays right of its point, clear of the line's tag,
  // and the last one right of its point too, under the stub and inside the plot.
  const K_VALUE_AT = Object.freeze({ 2: [14, 30], 4: [-20, 42], 8: [-20, 42], 16: [8, 38] });
  const K_POINTS = Object.freeze(v('k.curve').map(([k, value]) => Object.freeze({ k, value, x: K_X[k], y: shotY(value) })));
  if (K_POINTS.map((p) => p.k).join() !== KS.join() || K_POINTS.some((p) => three(p.value) !== t(K_FACT[p.k]))) throw Deck.fail('part 2: the curve of slide 10 is no longer the four values the paper prints, each with its fact');
  if (KS[0] !== SHOT.few.length || KS[KS.length - 1] !== SHOT.lanes || v('task.sample_k') !== SHOT.lanes) throw Deck.fail('part 2: the fan of slide 10 no longer runs from 2 continuations to the sample’s 16');
  // The lanes in the order they are drawn: each doubling sets its new lanes between the old.
  const LANE_ORDER = Object.freeze([...SHOT.few, 0, 8, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]);
  if ([...LANE_ORDER].sort((a, b) => a - b).join() !== util.range(SHOT.lanes).join()) throw Deck.fail('part 2: the lanes of slide 10 are no longer each drawn once');
  const kPoint = (k) => K_POINTS.find((p) => p.k === k);
  const kArt = () => {
    const last = kPoint(KS[KS.length - 1]);
    return `
    <svg class="dk-draw p2-svg p2-k__art" viewBox="0 0 ${SHOT.width} ${SHOT.height}" width="${SHOT.width}" height="${SHOT.height}">
      <g class="p2-k__shot">
        ${traceRoot()}
        ${kit.fan({ key: 'k', ox: SHOT.cutX, oy: SHOT.oy, bx: SHOT.bx, r: SHOT.r, lanes: util.range(SHOT.lanes).map((i) => fanLanes([i], SHOT.few.includes(i))[0]) })}
        <text class="p2-shot__what" x="${SHOT.bx + 44}" y="${SHOT.oy + 44}">continuations</text>
      </g>
      <text class="p2-shot__k dk-draw__pop" x="${SHOT.bx + 44}" y="${SHOT.oy + 4}">K = <tspan data-now></tspan></text>
      ${chartFrame('k')}
      <g class="p2-k__theirs">${jiaMarks()}
      </g>
      <g class="p2-k__axis">
        <line class="dk-draw__axis" x1="${SHOT.x0}" x2="${SHOT.x1}" y1="${SHOT.bottom}" y2="${SHOT.bottom}"/>
        <text class="dk-draw__end" x="${K_X[KS[0]] - 36}" y="${SHOT.bottom + 36}">K =</text>
        ${KS.map((k) => `
        <line class="dk-draw__axis" x1="${K_X[k]}" x2="${K_X[k]}" y1="${SHOT.bottom}" y2="${SHOT.bottom + 8}"/>
        <text class="dk-draw__num dk-draw__mid" x="${K_X[k]}" y="${SHOT.bottom + 36}">${k}</text>`).join('')}
      </g>
      ${K_POINTS.slice(1).map((p, i) => ['glow', 'seg'].map((mark) => `<path class="p2-k__${mark}" data-${mark}="${p.k}" pathLength="1" d="M${K_POINTS[i].x} ${K_POINTS[i].y} L${p.x} ${p.y}"/>`).join('')).join('')}
      <g class="p2-k__past">
        <path class="p2-k__rise" d="M${last.x + K_PAST.stub} ${round3(last.y - K_PAST.foot)} v${-K_PAST.rise}"/>
        <path d="M${last.x + K_PAST.stub - 8} ${round3(last.y - K_PAST.foot - K_PAST.rise + 10)} l8 -10 l8 10"/>
        <text class="p2-k__ask dk-draw__num" x="${last.x + K_PAST.stub + 14}" y="${round3(last.y - K_PAST.foot - K_PAST.rise / 2 + 8)}">?</text>
      </g>
      ${kit.ceilingLine({ key: 'k', x1: kPoint(KS[0]).x, x2: SHOT.x1, y: kPoint(KS[0]).y, tag: '', value: `${K_LEVEL.first[0]}<tspan x="${SHOT.x1 - 12}" dy="${K_LEVEL.rows}"> ${K_LEVEL.first[1]}</tspan>`, under: true })}
      ${kit.ceilingLine({ key: K_LEVEL.key, x1: kPoint(KS[0]).x, x2: last.x + K_PAST.stub, y: kPoint(KS[0]).y, tag: '' })}
      <text class="p2-k__now dk-draw__end" x="${kPoint(KS[0]).x - K_LEVEL.gap}" y="${round3(last.y + 8)}">${K_LEVEL.last}</text>
      <text class="p2-k__tag dk-draw__end" x="${round3(kPoint(KS[0]).x + K_VALUE_AT[KS[0]][0] - K_TAG.gap)}" y="${round3(kPoint(KS[0]).y + K_VALUE_AT[KS[0]][1])}">${K_TAG.text}</text>
      ${K_POINTS.map((p) => `
      <circle class="p2-k__point dk-draw__pop" data-k="${p.k}" cx="${p.x}" cy="${p.y}" r="8"/>
      <text class="p2-k__value dk-draw__num" data-value="${p.k}" x="${round3(p.x + K_VALUE_AT[p.k][0])}" y="${round3(p.y + K_VALUE_AT[p.k][1])}">${t(K_FACT[p.k])}</text>`).join('')}
      <text class="p2-k__adds dk-draw__num dk-draw__mid dk-draw__pop" x="${(last.x + kPoint(KS[KS.length - 2]).x) / 2}" y="${round3(last.y - K_TAG.addsOver)}">+${t('k.step_8_16')}</text>
    </svg>`;
  };
  // The entrance's caption says where the data are from and what the clicks do: the paper's
  // sentence without its middle, "the resampling AUROC grows as", which the title's verdict
  // says on the last click ("keeps rising with K"). At K = 16 the caption is the paper's
  // sentence on the last doubling; what its next one concludes ('r2.curve': a curve over K,
  // not a single value) is the practice of the last click, and the presenter says it.
  // Until the content pass of 2026-12-03 both captions printed the paper's sentences whole,
  // and until 2026-12-04 the title's second half said the conclusion once more.
  // Since the user's rulings of 2026-12-06 (SPEC.md, section 7.29):
  // - the entrance's caption says "our task" where the paper says "the main task" (the talk
  //   shows one task; the fact keeps the paper's words, the caption is the screen's own);
  // - `so`, the click after the curve is drawn: what the four points mean for anyone who
  //   reads one of them as the ceiling, in the paper's words for it ("biased low",
  //   'r1.biased_low'; "still", 'r2.adds'). It says nothing of a real ceiling that the
  //   curve would approach: result 1 found that our data reject the assumption under which
  //   there is one;
  // - `answer`, the click after that: Part 2 closes its own loop and answers the paper's
  //   first question ('ask.1'), which stands in the head of results 1 and 2, with what the
  //   two results found: the condition of result 1 ('r1.needs': "the rest of the trace must
  //   behave like one more fresh continuation"), the K of result 2, and that in our data
  //   neither holds ('r1.rejected'; 'r2.adds': at 16 the estimate still rises). The block
  //   stays to the last click, over the practice. Its second row names the label, "In our
  //   data, against each run’s own outcome, ..." (since 2026-12-08; "Against own outcome,
  //   ..." since the second cold read of the revised deck, 2026-12-07): slide
  //   9 has said that against a held-out continuation the bound holds by construction, and
  //   "In our data, neither holds." read as taking that back. Both results are scored
  //   against the trace's own outcome ('p2.k_label'; the chip in the plot).
  // Since the third cold read of the revised deck (2026-12-07):
  // - `low`, the entrance and the click after it: the paper's two sentences on a small K
  //   (LOW_SAYS, with "estimate" and "biased low" in bold, and JIA_SAYS), which closed
  //   slide 9 until then;
  // - the answer names the paper's first question as slides 3 and 5 do, "RQ1" (it read
  //   "Question 1", and slide 7's columns are headed "Question 1" to "Question 3", which
  //   are questions of the task).
  const K_SAYS = (() => {
    const [said, titled, theirs, ours] = [t('r2.grows'), 'the resampling AUROC grows as ', 'On the main task, ', 'On our task, '];
    if (!said.startsWith(theirs) || !said.includes(titled)) throw Deck.fail('part 2: r2.grows no longer names the main task and the growth that the verdict of slide 10’s title states');
    if (!/rest of the trace must behave like one more fresh continuation/.test(t('r1.needs')) || t('r1.rejected') !== 'Our data reject the assumption.' || !/an estimate from a small K is biased low/.test(t('r1.biased_low')) || !/^Even going from 8 to 16 still adds/.test(t('r2.adds')) || Deck.motifs.questions[0].ask !== 'When is that ceiling really a ceiling?') throw Deck.fail('part 2: the short paper no longer says what the last two captions of slide 10 conclude (the condition of result 1, a small K biased low, the rise that 16 continuations still add), or its first question is no longer about the ceiling');
    // Since the user's rulings of 2026-12-08 on what is memorized (SPEC.md, section 7.42)
    // the captions carry the script's key sentences: the entrance opens on why a small K
    // pulls the estimate down (the paper's 'p2.noise_lowers' in the script's words) over the
    // paper's two sentences; our own data are said in the script's sentences, the K of each
    // click with its value (`grows` until then "On our task, we draw more continuations.",
    // which the script did not say); the click of K = 16 says its value before the paper's
    // sentence on what 8 to 16 adds; and the answer to RQ1 is a sentence ("a real ceiling
    // only when ..." until then).
    if (!/noisy reading of the continuation probability/.test(t('p2.noise_lowers'))) throw Deck.fail('part 2: the paper no longer says that a share is a noisy reading of the continuation probability, which pulls the estimate down, as the entrance of slide 10 says');
    // The paper's sentence on what 8 to 16 adds, without its "Even" since the second cold
    // read of 2026-12-08: "even" and "still" said the same thing twice.
    const ADDS = t('r2.adds').replace(/^Even going /, 'Going ');
    if (!/^Going from \d+ to \d+ still adds /.test(ADDS)) throw Deck.fail('part 2: r2.adds no longer opens on "Even going from", which slide 10 prints without its "Even"');
    const value = (k) => t(K_FACT[k]);
    return Object.freeze({
      low: ['With few continuations, each share is noisy, and the noise pulls the estimate down.', bold(bold(LOW_SAYS, 'biased low'), 'estimate'), JIA_SAYS],
      grows: [
        `We use ${KS[0]} of our ${KS[KS.length - 1]} continuations per prefix, and the resampling AUROC is ${value(KS[0])}.`,
        `With ${KS[1]} of them, it rises to ${value(KS[1])}. With ${KS[2]}, to ${value(KS[2])}.`,
      ],
      still: [`With all ${KS[3]}, it is ${value(KS[3])}. ${ADDS}`],
      // The evidence before what follows from it since the cold read of 2026-12-08 (it was
      // "So the estimate at any one K is biased low: at K = 16 it is still rising.").
      so: [`At K = ${KS[KS.length - 1]} it is still rising, so the estimate at any one K is biased low.`],
      answer: [
        `<b>RQ${Deck.motifs.questions[0].n}:</b> the ceiling is real only when the rest of the trace behaves like a fresh continuation, and K is large enough.`,
        `In our data, against each run’s ${LABELS.own.chip}, neither holds.`,
      ],
    });
  })();

  Deck.register({
    id: 'p2-k',
    part: PART,
    kicker: KICK_RESULTS,
    // The paper's bold sentence with the score under its name (K_TITLE), its verdict held
    // back to the click of the answer. What the paper
    // concludes from the table ('r2.curve': a curve over K, not a single value) was the
    // title's second half until 2026-12-04; the practice of the last click says it.
    title: `${K_TITLE.subject}<br><em>${K_TITLE.verdict}</em>`,
    cues: [],
    // The extended draft for the label that the curve is scored against ('p2.k_label')
    // and for where the curve ends ('p2.k_from_16': its points come from the sample's 16
    // continuations). The draft's place is its section 4, which holds both (Figure 2 and
    // Sec. 4.4).
    // The draft's section 4 also gives the reason beside the entrance's arrow
    // ('p2.noise_lowers'). The short paper's Results 1 for its two sentences on a small K, and Jia et al. for
    // the one setting of theirs that those name: the line's tag and the caption say "the
    // recent work" in words, and the footer prints the citation. That paper was not opened
    // for the deck.
    cite: [{ src: 'course', where: 'Results 1, 2; Conclusion' }, { src: 'paper', where: 'Sec. 4' }, { src: 'jia2026' }],
    html: `
      <div class="dk-res p2-k">
        ${kTop()}
        <div class="dk-res__picture">
          ${kArt()}
          ${/* "within each question" left with the user's ruling of 2026-12-07: Part 2 no longer defines it; "each run's" before the chip since the cold read of 2026-12-08 ("scored against own outcome" had no determiner) */ ''}${[K_WHOSE, `scored against each run’s <span class="dk-chip">${LABELS.own.chip}</span>`].map((row, i, rows) => `
          <p class="p2-k__label" style="left:${SHOT.x0 + 12}px;top:${SHOT.bottom - K_ROWS.last - (rows.length - 1 - i) * K_ROWS.pitch}px">${row}</p>`).join('')}
        </div>
        ${kit.says(K_SAYS, { inner: `<div class="p2-k__rec" data-bleed>${kit.resultPractice(2)}</div>` })}
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      // The last doubling's rise is the difference of the table's last two values, and the
      // practice of the last click is what the paper concludes from the table.
      if (round3(fact('k.u16').value - fact('k.u8').value) !== fact('r2.adds').value || fact('k.step_8_16').value !== fact('r2.adds').value || !fact('r2.adds').text.includes(`from ${KS[2]} to ${KS[3]} still adds ${t('k.step_8_16')}`)) throw new Error('the rise from 8 to 16 continuations is no longer the difference of the paper’s two values');
      if (!/reported as a curve over K, not as a single value/.test(fact('r2.curve').text) || !/curve over K/.test(Deck.motifs.practices[RESULT_SET[1].practice - 1].text)) throw new Error('the paper no longer concludes what the practice of slide 10 asks for, a curve over K');
      if (K_POINTS.some((p, i) => i && !(p.value > K_POINTS[i - 1].value))) throw new Error('the paper’s values no longer rise with K');
      // The curve's label: the extended draft says of these values that they are scored
      // against the trace's own outcome ('p2.k_label'), the chip is that label's, and the
      // practice asks to say which label.
      if (!fact('p2.k_label').text.endsWith(LABELS.own.full) || !LABELS.own.full.endsWith(LABELS.own.chip) || !fact('p2.k_label').file.includes(`${t(K_FACT[KS[0]])} at $K = ${KS[0]}$`) || !/say which label it is scored against/.test(Deck.motifs.practices[RESULT_SET[1].practice - 1].text)) throw new Error('the curve of slide 10 is no longer scored against the trace’s own outcome, or the practice no longer asks for the label');
      // Past 16 the curve has no point: its points come from the sample's 16 continuations.
      // The curve's tag names it as the practice does, and the head asks about the estimate
      // that the recent work's line is tagged as.
      if (fact('p2.k_from_16').value !== KS[KS.length - 1]) throw new Error('the curve of slide 10 no longer ends at the 16 continuations its points are computed from');
      if (!Deck.motifs.practices[RESULT_SET[1].practice - 1].text.includes(`the ${K_TAG.text}`) || !JIA_TAG.endsWith('ceiling estimate') || !K_ASKS.includes(JIA_TAG.split(' ').pop())) throw new Error('the curve of slide 10 is no longer tagged with the practice’s name for it, or the head of slide 10 no longer asks about the estimate that the recent work’s line is tagged as');
      // The pairs of the curve: the draft's within-cluster AUROC, of two traces of the same
      // question, in the short paper's words for it.
      if (!/within-cluster AUROC/.test(fact('p2.k_within').file) || !/of the same question/.test(fact('p2.k_within').file) || fact('p2.metric_within').text !== fact('p2.k_within').text || !fact('p2.metric_within').file.includes(`AUROC computed ${fact('p2.k_within').text}`)) throw new Error('the curve of slide 10 is no longer a within-question AUROC, or the short paper no longer calls it that');
      // The entrance and click 1: the paper's sentence has the two values, the monitor's
      // above the ceiling estimate's, and the picture prints them; the reason beside the
      // arrow is the draft's, and slide 8's word for the share.
      const jia = fact('r1.jia');
      if (!(fact('r1.jia_monitor').value > fact('r1.jia_ceiling').value) || !jia.text.includes(`(${t('r1.jia_monitor')} against ${t('r1.jia_ceiling')})`) || !/does beat their ceiling/.test(jia.text)) throw new Error('the paper no longer reports a monitor of Jia et al. above its ceiling as slide 10 draws it');
      if (!/noisy reading/.test(fact('p2.noise_lowers').text) || !/at or below its limit in expectation, less so as K grows/.test(fact('p2.noise_lowers').text) || !/^at large K, the value is higher$/.test(JIA_WHY[0]) || !/noisy reading/.test(fact('p2.noisy').text) || !/an estimate from a small K is biased low, so a reader can beat it/.test(fact('r1.biased_low').text) || !/estimate$/.test(JIA_TAG)) throw new Error('the extended draft no longer gives the noisy share as the reason for an estimate that is biased low');
      const fanK = ctx.q('[data-fan="k"]');
      const line = ctx.q('[data-ceiling="k"]');
      const rising = ctx.q(`[data-ceiling="${K_LEVEL.key}"]`);
      const point = (k) => ctx.q(`.p2-k__point[data-k="${k}"]`);
      const value = (k) => ctx.q(`.p2-k__value[data-value="${k}"]`);
      const lanesOf = (k) => LANE_ORDER.slice(k / 2, k);
      const big = ctx.q('.p2-shot__k.dk-draw__pop');

      // What gives way to the monitor on click 1 and returns on click 2: the slide's head,
      // and in the plot the axis and the arrow with its two rows. A line of the caption.
      const head = ctx.qa('.dk-kicker, .dk-title, .dk-result');
      const frame = ctx.qa('.p2-c__gloss, [data-axis="k"]');
      const row = (key, i) => `[data-says-line="${key}:${i}"]`;

      // Enter: what the paper says of a small K. Its sentence stands in the caption; then,
      // on the axis, the ceiling estimate of the recent work comes first, a line with its
      // tag and its value; then what lies higher, as words with no height of their own
      // (their row and the dashed opening under it); then the arrow from the line up to
      // them, with its reason. Two things stand on the axis before a monitor does. The
      // line's tag names its owner, "recent work’s ceiling estimate"; the caption's
      // sentence on that setting is the next click's. The left half is empty: the fan of
      // our own continuations arrives with our own data, two clicks later.
      const enter = ctx.step({ label: 'result 2 of 5: from a small K the estimate is biased low; the ceiling estimate of the recent work' });
      kit.enterResult(enter);
      kit.say(enter, 'low', [300, 1400]);
      enter.tween('[data-axis="k"]', { opacity: [0, 1] }, { at: 500 });
      enter.tween('[data-ceiling="jia"]', { opacity: [0, 1], y: [JIA.ceiling - 40, JIA.ceiling] }, { at: 1100, dur: 600 });
      enter.tween('.p2-c__real', { opacity: [0, 1] }, { at: 2000 });
      enter.tween('.p2-c__why', { opacity: [0, 1] }, { at: 2600 });
      enter.hold(400);

      // Click 1, wow 2a: their own monitor rises above the recent work's ceiling estimate.
      // For this click the stage is left to the line and the monitor: the caption's first
      // row, the head, the axis and the arrow step far back (they return with the next
      // click). The monitor shows inside the plot, whole over the axis's foot and under
      // the line, and its name shows with it, where the monitor will stand (the two are
      // the only marks in the reader's color; beside the dot the name would run into the
      // line's tag). It comes up to the line and touches it from below, stands there for
      // `pause`, and then goes through to its own value. The trail is drawn behind it,
      // from the axis up. As its middle crosses the line, the line glows where it is
      // crossed, the glow spreading along it as it fades, and two rings spread from the
      // crossing, the second smaller and later: a ripple; under the monitor's name its verb
      // shows from that instant, "rises above". The monitor has a halo while it moves. All
      // of it is over when the monitor has landed and its value has popped; then the
      // caption gets its second row, the paper's sentence on this setting (JIA_SAYS), at
      // full strength under the first row, which has stepped back: the sentence says what
      // the picture has just shown, and not before it (`said`). Every mark is a track of
      // the timeline, so a frame is the same however it is reached, and with reduced
      // motion the click shows its end state, without glow or ripple.
      const through = ctx.step({ label: 'wow 2a: in one setting of the recent work, its own monitor rises above its ceiling estimate' });
      const [shows, rises, slows, pause, goes] = [500, 700, 600, 100, 600];
      const start = SHOT.bottom - JIA.r - 4;
      const touch = JIA.ceiling + JIA.r + 2;
      if (!(start + JIA.r < SHOT.bottom) || !(start - touch > JIA.r)) throw new Error('on slide 10 the monitor no longer starts inside the plot, whole over the axis’s foot and clear of the line it comes up to');
      const touches = rises + slows;
      const pushes = touches + pause;
      // When the monitor's middle is on the line: the share of the way from `touch` to its
      // value, read back through the easing of that move (inOut, in its first half).
      const share = (touch - JIA.ceiling) / (touch - JIA.monitor);
      if (!(share > 0 && share < 0.5)) throw new Error('on slide 10 the monitor no longer crosses the line in the first half of its way from the line to its value');
      const crossed = Math.round(pushes + goes * Math.cbrt(share / 4));
      const lands = pushes + goes;
      const said = lands + 500;
      const moves = ctx.qa('.p2-c__monitor, .p2-c__halo');
      through.tween(`${row('low', 0)}, ${row('low', 1)}`, { opacity: [1, JIA.away] }, { dur: dur.enter });
      through.tween(row('low', 2), { opacity: [0, 1] }, { at: said, dur: dur.enter });
      through.tween([...head, ...frame], { opacity: [1, JIA.away] }, { dur: dur.enter });
      through.tween('.p2-c__monitor, .p2-c__who:not(.p2-c__went), .p2-c__trail', { opacity: [0, 1] }, { at: shows, dur: dur.micro });
      through.tween('.p2-c__went', { opacity: [0, 1] }, { at: crossed, dur: dur.enter });
      through.tween(moves, { 'attr:cy': [start, touch] }, { at: rises, dur: slows, ease: 'out' });
      through.tween(moves, { 'attr:cy': [touch, JIA.monitor] }, { at: pushes, dur: goes, ease: 'inOut' });
      through.tween('.p2-c__trail', { 'attr:y2': [start, touch] }, { at: rises, dur: slows, ease: 'out' });
      through.tween('.p2-c__trail', { 'attr:y2': [touch, JIA.monitor] }, { at: pushes, dur: goes, ease: 'inOut' });
      through.tween('.p2-c__halo', { opacity: [0, 0.55] }, { at: rises, dur: slows });
      through.tween('.p2-c__halo', { opacity: [0.55, 0.9] }, { at: pushes, dur: crossed - pushes });
      through.tween('.p2-c__halo', { opacity: [0.9, 0] }, { at: crossed, dur: lands - crossed + dur.enter });
      through.tween('.p2-c__glow', { opacity: [0, 0.95] }, { at: crossed - 60, dur: 60 });
      through.tween('.p2-c__glow', { 'attr:x1': [JIA.x - 28, JIA.x - 190], 'attr:x2': [JIA.x + 28, JIA.x + 190], opacity: [0.95, 0] }, { at: crossed, dur: 700 });
      through.tween('.p2-c__ring[data-ring="0"]', { opacity: [0, 0.9] }, { at: crossed, dur: 0 });
      through.tween('.p2-c__ring[data-ring="0"]', { 'attr:r': [JIA.r, 64], opacity: [0.9, 0] }, { at: crossed, dur: 700 });
      through.tween('.p2-c__ring[data-ring="1"]', { opacity: [0, 0.6] }, { at: crossed + 140, dur: 0 });
      through.tween('.p2-c__ring[data-ring="1"]', { 'attr:r': [JIA.r, 40], opacity: [0.6, 0] }, { at: crossed + 140, dur: 600 });
      through.tween('.p2-c__monitor', { scale: [1.5, 1] }, { at: lands, dur: dur.enter });
      through.tween('.p2-c__beat', { opacity: [0, 1], scale: [1.8, 1] }, { at: lands + 200, dur: dur.enter, ease: 'back' });
      through.hold(400);

      // Click 2: our own data. The head and the axis return, and the marks of the recent
      // work go, in the first 300 ms: they are their numbers, of another task and other
      // models, which ours do not compare with (the first row under the curve's tag says
      // so, K_WHOSE), so the two are never on the axis together. It is the one click of a
      // result slide that takes marks off the picture; until the third cold read of the
      // revised deck (2026-12-07) the change from slide 9 to this slide took them. At the
      // left the prefix and its two continuations arrive, after the marks have gone and
      // before the first point of the curve. The plot stands empty for a beat, and our own
      // estimate at K = 2 arrives: its point over the tick, its value and the curve's tag,
      // and then the level, drawn from the point to the right. A line that faded in where
      // theirs had faded out, in the same color on the same axis, read as their line moved
      // up; so did a whole line drawn across the plot with the tag under its left end,
      // where theirs had it (the fourth cold read of 2026-12-03).
      const first = kPoint(KS[0]);
      const ours = 900;
      const stroke = line.querySelector('.dk-ceiling__line');
      const own = ctx.step({ label: 'our own data from K = 2: the marks of the recent work go' });
      own.tween([...head, ctx.q('[data-axis="k"]')], { opacity: [JIA.away, 1] }, { dur: dur.enter });
      own.tween('.p2-k__theirs', { opacity: [1, 0] }, { at: 0, dur: 300 });
      kit.say(own, 'grows', [400], { leaves: 'low' });
      own.tween('.p2-k__shot', { opacity: [0, 1] }, { at: 350, dur: dur.enter });
      own.type('[data-now]', String(KS[0]), { at: 0, dur: 0 });
      own.tween(big, { opacity: [0, 1], scale: [1.3, 1] }, { at: 700 });
      own.tween('.p2-k__axis', { opacity: [0, 1] }, { at: 600 });
      own.tween(point(KS[0]), { opacity: [0, 1], scale: [2.4, 1] }, { at: ours, dur: dur.enter });
      own.tween([value(KS[0]), ctx.q('.p2-k__tag')], { opacity: [0, 1] }, { at: ours + 100 });
      own.tween(line, { opacity: [0, 1] }, { at: ours + dur.enter, dur: dur.micro });
      own.tween(stroke, { 'attr:x2': [first.x, SHOT.x1] }, { at: ours + dur.enter, dur: dur.move, ease: 'inOut' });
      own.tween(line.querySelector('.dk-ceiling__value'), { opacity: [0, 1] }, { at: ours + dur.enter + dur.move });
      own.show('.p2-k__label', { at: ours + dur.enter + dur.move, rise: 0 });
      own.hold(300);

      // A doubling: the new lanes are drawn between the old, then the curve climbs to the
      // paper's value, and a point stays where it stops. While the stretch is drawn it
      // glows: a soft copy of it under it, drawn with it and gone `after` it has arrived.
      // Nothing else glows, and nothing that stands moves.
      const after = 600;
      const double = (step, k, from = 0) => {
        const fresh = lanesOf(k);
        const stagger = Math.round(360 / fresh.length);
        step.type('[data-now]', String(k), { at: from + 0, dur: 0 });
        step.tween(big, { scale: [1.35, 1] }, { at: from + 0, dur: dur.enter });
        fresh.forEach((id, i) => kit.fanDraw(step, kit.fanLane(fanK, id), { at: from + 100 + i * stagger, dur: 500 }));
        const climbs = from + 100 + fresh.length * stagger + 400;
        step.tween(`.p2-k__seg[data-seg="${k}"], .p2-k__glow[data-glow="${k}"]`, { 'stroke-dashoffset': [1, 0] }, { at: climbs, dur: dur.move, ease: 'inOut' });
        step.tween(`.p2-k__glow[data-glow="${k}"]`, { opacity: [0, 0.85] }, { at: climbs, dur: dur.micro });
        step.tween(`.p2-k__glow[data-glow="${k}"]`, { opacity: [0.85, 0] }, { at: climbs + dur.move, dur: after });
        step.tween(point(k), { opacity: [0, 1], scale: [2.4, 1] }, { at: climbs + dur.move, dur: dur.enter });
        step.tween(value(k), { opacity: [0, 1] }, { at: climbs + dur.move + 100 });
        return { climbs, landed: climbs + dur.move + dur.enter };
      };
      // The level of K = 2 stays amber while the curve climbs past it (gray from the first
      // doubling until the user's ruling of 2026-12-06): it is the ceiling that one K gives,
      // and the click after the curve moves it.
      // K = 4 and K = 8 on one click since the user's ruling of 2026-12-07 (a click each
      // until then): two doublings, one after the other.
      const four = ctx.step({ label: 'K = 4 and K = 8: the curve climbs' });
      const { landed: atFour } = double(four, KS[1]);
      four.tween(row('grows', 1), { opacity: [0, 1] }, { at: atFour, dur: dur.enter });
      double(four, KS[2], atFour + 300);
      four.hold(300);

      // Click 5, wow 2b: at K = 16 it is still rising. The step ends on the last rise and
      // its sentence; what follows from it waits for the next click.
      const still = ctx.step({ label: 'wow 2b: at K = 16 the estimate is still rising' });
      const { landed } = double(still, KS[3]);
      kit.say(still, 'still', [landed], { leaves: 'grows', leaveAt: landed - dur.micro });
      still.tween('.p2-k__adds', { opacity: [0, 1], scale: [1.8, 1] }, { at: landed + 100, dur: dur.enter, ease: 'back' });
      still.hold(400);

      // Click 6, "so what" (the user's ruling of 2026-12-06): the level itself climbs. An
      // amber copy of the level leaves K = 2, which turns gray and keeps its words, and
      // stops at the level of each later K, where that K's point answers with a pulse; at
      // the level of K = 16 it rests. Then, from its right end, the dashed arrow rises to
      // its "?": what lies past 16 has a direction and no height. Then the line's words,
      // and the caption's conclusion. The copy is a mark of its own, so that no mark that
      // stands is moved (the level of K = 2 stays where it is).
      const so = ctx.step({ label: 'so what: the ceiling climbs with K, to a question mark; the estimate at any one K is biased low' });
      const CLIMB = Object.freeze({ at: 300, leg: 450, rest: 200 });
      const levels = KS.map((k) => kPoint(k).y);
      const legAt = (i) => CLIMB.at + i * (CLIMB.leg + CLIMB.rest);
      const arrived = legAt(levels.length - 2) + CLIMB.leg;
      so.cls(line, 'p2-is-past', { at: CLIMB.at });
      so.tween(rising, { opacity: [0, 1] }, { at: 0, dur: dur.micro });
      levels.slice(1).forEach((to, i) => {
        so.tween(rising, { y: [levels[i], to] }, { at: legAt(i), dur: CLIMB.leg, ease: 'inOut' });
        if (KS[i + 1] !== undefined) so.tween(point(KS[i + 1]), { scale: [1.8, 1] }, { at: legAt(i) + CLIMB.leg - 100, dur: dur.enter });
      });
      so.tween('.p2-k__past', { opacity: [0, 1], y: [K_PAST.rise / 2, 0] }, { at: arrived + CLIMB.rest, dur: CLIMB.leg, ease: 'out' });
      so.tween('.p2-k__now', { opacity: [0, 1] }, { at: arrived + 100 });
      kit.say(so, 'so', [arrived + CLIMB.rest + CLIMB.leg + 200], { leaves: 'still', leaveAt: arrived + CLIMB.rest + CLIMB.leg });
      so.hold(400);

      // Click 7: the answer, which no step before has shown. The title gets its verdict,
      // and under the picture Part 2 answers the question that results 1 and 2 stand under
      // (the head has shown it since slide 9), both lines at once.
      const answer = ctx.step({ label: 'the answer: keeps rising with K; RQ1: a real ceiling only when the rest behaves like a fresh continuation and K is large enough; in our data neither holds' });
      kit.say(answer, 'answer', [dur.micro, dur.micro], { leaves: 'so' });
      revealTitle(ctx, answer, 0);
      answer.hold(400);

      // Click 8, the last: the drawing steps back and the practice arrives under the
      // answer, which stays at full strength (these are kit.conclude's moves but its first:
      // nothing leaves). The curve's label stays at full strength too: the slide says which
      // label, as the practice asks.
      const ends = ctx.step({ label: 'recommendation: report the curve over K, and say which label' });
      ends.tween('.p2-k__art', { opacity: [1, 0.4] }, { dur: dur.enter });
      ends.show('.dk-rec', { at: dur.enter });
      ends.hold(dur.enter + 300);
    },
  });
})();
