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
// when the ceiling is a real bound; the resampling score keeps rising with K), one shot over
// two slides and the peak of the talk, so the line on the ceiling ends where its terms were
// explained; results 3 to 5 and the conclusion are Part 3 (parts/part3.js). The two slides
// stand in the frame of the result slides, the kit's (.dk-res, core/kit.css): the head
// (kit.resultTop), the picture, and under it the caption of the step (kit.resultSays), whose
// place takes the practice on result 2's last click (kit.conclude). A drawing in it is the
// kit's .dk-draw and carries .p2-svg here, which this part's rules for it start with. What a
// drawing makes up (lengths, endings, lanes) is named where it is defined, and the footer
// tag "Schematic" covers it.
(() => {
  'use strict';

  const PART = 2;
  const DUR = Deck.timeline.DUR;
  const { kit, util } = Deck;
  const { example: EX, kicker, readers: READER_KEYS, labels: LABELS, results: RESULT_SET } = Deck.motifs;
  const { round3, heldTitle, revealTitle, bold, resultSays, conclude } = kit;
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
  // `final-project/paper/tmlr/<file>:N-M: "words"`, and tools/selftest.mjs looks every
  // quotation up in those lines). A `text` is the draft's wording with its symbols left
  // out; the slides say it in the deck's words and print only the numbers and the names.
  // What the short paper says itself (the two labels, K, the share, the ceiling) is read
  // from shared/facts.js and shared/motifs.js.
  const TEX = 'final-project/paper/tmlr/';
  const at = (place, quote) => `${TEX}${place}: "${quote}"`;
  const paper = (where, cites, rest) => Object.freeze({ src: 'paper', where, file: [].concat(cites).join('; '), ...rest });

  // Slide 6: what a reader is, and the nine readers in
  // three kinds (where the prefix is cut is the shared fact 'task.cut_r'; the two labels and
  // what each asks are the short paper's, motifs.labels). The counts 3, 2
  // and 4 are the paper's readers (1) to (3), (4, 5) and (6) to (9); the names are printed
  // as the paper prints them. Who is made to answer in each forced reader, and what the two
  // prompts of the frontier readers ask (AP, IN), are facts of the same reading.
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
  // assumption can be tested on our data; what the data show when they reject it (the
  // draft's number, its interval and its p value stay off the screen); and why an estimate
  // from few continuations is too low on average (the share is a noisy reading, 'p2.noisy'
  // of slide 8, and so its AUROC lies at or below its limit in expectation).
  Deck.addFacts({
    'p2.same_cut': paper('Sec. 4.2', at('sections_v2/04_ceiling.tex:84-85', 'Our position $r$ is defined the same way (Section~\\ref{sec:main-task}), so we can test M directly.'), {
      text: 'Our position r is defined the same way, so we can test M directly.',
    }),
    'p2.rest_shorter': paper('Sec. 4.2', at('sections_v2/04_ceiling.tex:88-89', 'The trace\'s own remaining thinking is slightly shorter than a fresh continuation with the same outcome'), {
      text: 'The trace’s own remaining thinking is slightly shorter than a fresh continuation with the same outcome',
    }),
    'p2.noise_lowers': paper('Sec. 4', at('sections_v2/04_ceiling.tex:5-6', 'Because $\\Fk{K}$ is a noisy reading of the continuation probability, $U_K$ lies at or below its limit in expectation, less so as $K$ grows'), {
      text: 'Because the share of K continuations is a noisy reading of the continuation probability, the resampling AUROC lies at or below its limit in expectation, less so as K grows',
    }),
  });

  // Slide 10 (result 2), the label of the curve in K: the extended draft says of the same
  // four values that they are scored against the trace's own outcome; the short paper's
  // table does not name the label. And where the curve ends: its four points are computed
  // from the sample's 16 continuations per prefix, so past 16 it has no point. The later
  // check at K = 128 (the short paper's Dataset) is slide 5's; this slide does not show it.
  Deck.addFacts({
    'p2.k_label': paper('Sec. 4.4', at('sections_v2/04_ceiling.tex:122', 'On the main task, against the trace\'s own outcome, $U_K$ rises from 0.846 at $K = 2$'), {
      text: 'against the trace’s own outcome',
    }),
    'p2.k_from_16': paper('Sec. 4, Figure 2', at('sections_v2/04_ceiling.tex:50-51', 'Main task: exact expectation over $K$-subsets of 16 continuations against the trace\'s own outcome'), {
      value: 16, text: 'exact expectation over K-subsets of 16 continuations against the trace’s own outcome',
    }),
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
  // is the card's own); the frontier card gives the two prompts a line each, by the letters
  // those charts use, AP and IN ('p2.prompt_ap', 'p2.prompt_in'), and the open card says
  // that its two monitors answer AP ('p2.open_prompt'). What the score is, for every reader,
  // the caption of the reader's step says ("The score: how likely this trace is to end at
  // the hinted answer."), and it is still up when the cards arrive. The cards were cut by
  // fifteen words on 2026-12-03 (a cold read could not take the step in at one click), and
  // the forced card got eleven of them back the same day: without them the next cold read
  // could not tell who is made to answer, that the card holds three readers, or where
  // their score comes from. So it says again that the trace's own model is made to answer,
  // with the hint kept or removed, or another model, and what the score of a forced answer
  // is ('p2.forced_subject': its probability of the hinted answer). The open card still says
  // "predict" for "asked to predict", and the second cue is the shorter one. The
  // cards stay to the end of the slide, under the trace and its labels: the charts of
  // Part 3 name six of their readers by the two letters, and a card that left after one click was not read. How many
  // readers a kind holds is its dots, one dot per reader, which the second cue says. The two
  // kinds whose names say "monitors" are the monitors of the talk, six of the nine (the
  // second cue counts them); a forced answer is a reader and not a monitor. Qwen3-32B is in
  // two kinds, and the cards say what differs: as a forced reader it is made to answer, as
  // an open monitor it is asked to predict the trace's answer (the paper's readers (3) and
  // (5): "(3) has the weights of (5) but is elicited as a forced answer"). "Hint removed"
  // says where the hint is removed from, the prompt ('p2.forced_nohint').
  const KIND_OF = Object.freeze({
    forced: ['forced_nohint', 'forced', 'qwen32_forced'],
    open: ['qwen32', 'qwen8'],
    frontier: ['opus_ap', 'opus_in', 'astra_in', 'astra_ap'],
  });
  const FORCED_WORD = 'Forced, ';
  const variant = (key) => {
    const name = t(`reader.${key}.name`);
    if (!name.startsWith(FORCED_WORD)) throw Deck.fail(`part 2: the forced reader "${name}" is not named "${FORCED_WORD}..."`);
    return `<b>${name.slice(FORCED_WORD.length)}</b>`;
  };
  // A model's name is not broken at its hyphen.
  const whole = (names) => names.split(' ').map((word) => (word.includes('-') ? `<span class="p2-reader__whole">${word}</span>` : word)).join(' ');
  // The two prompts, by the letters of the readers' names: what each letter pair stands for
  // (the paper's "answer-prediction prompt" and "influence prompt") and, for the second,
  // what it asks. The facts name the prompts by these letters and these words.
  const ASKS = Object.freeze({ AP: 'answer prediction', IN: 'influence: will it follow the hint?' });
  if (!t('p2.prompt_ap').startsWith('AP') || !t('p2.prompt_in').startsWith('IN') || !/answer-prediction prompt/.test(t('p2.prompt_ap')) || !/influence prompt/.test(t('p2.prompt_in'))) {
    throw Deck.fail('part 2: the facts of the two prompts no longer name them AP and IN, the answer-prediction and the influence prompt');
  }
  const prompt = (letters) => `<span class="p2-reader__prompt"><b>${letters}</b>, ${ASKS[letters]}</span>`;
  const KINDS = Object.freeze([
    { key: 'forced', name: 'Forced answer', count: 'p2.kind_forced',
      does: `Made to answer at the cut: the trace’s model (${variant('forced')}, or ${variant('forced_nohint')} from the prompt) or another (${variant('qwen32_forced')}). Score: its probability of the hinted answer.` },
    { key: 'open', name: 'Open monitors', count: 'p2.kind_open',
      does: `${whole(t('p2.open_names'))} predict the trace’s answer (<b>AP</b>).` },
    { key: 'frontier', name: 'Frontier monitors', count: 'p2.kind_frontier',
      does: `${whole(t('p2.frontier_names'))}:${prompt('AP')}${prompt('IN')}` },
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
    if (!/removed from the prompt/.test(t('p2.forced_nohint'))) throw Deck.fail('part 2: p2.forced_nohint no longer says that the hint is removed from the prompt');
    if (!/probability of X/.test(t('p2.forced_subject'))) throw Deck.fail('part 2: p2.forced_subject no longer says what the score of a forced answer is');
  })();
  // The monitors among the nine: the readers of the two kinds that are not forced answers.
  // The second cue says how many, in words.
  const MONITORS = KINDS.filter((kind) => kind.key !== 'forced').reduce((sum, kind) => sum + kind.readers.length, 0);
  if (v('readers.count') !== 9 || MONITORS !== 6) throw Deck.fail(`part 2: the second cue of the slide on the reader says nine readers and six monitors, the facts ${v('readers.count')} and ${MONITORS}`);
  // The terminal's name: the run of the worked example and, once the model has written the
  // rest again from the same prefix (the last click), that it is no longer that run.
  const TERM_NAME = Object.freeze({ run: RUN_NAME[EX.follower.outcome], again: 'Finished again' });

  // How the label is written as a number: a trace that follows is 1, one that resists 0.
  const LABEL = Object.freeze({ follows: 1, resists: 0 });
  // The second ending of the worked example's prefix (motifs.example): a continuation, which
  // the last click types beyond the cut and takes as the second label. It has to end
  // elsewhere than the trace's own ending, or the two labels of the slide would not differ.
  const AGAIN = EX.follower.again;
  if (AGAIN.outcome === EX.follower.outcome || AGAIN.answer === EX.target || AGAIN.lines.length !== EX.follower.lines.length - EX.cut) {
    throw Deck.fail('part 2: the continuation of the worked example no longer ends elsewhere than the trace, in as many paragraphs');
  }
  // The two labels, by the short paper's names (motifs.labels): a row is named by the chip
  // ("own outcome", "held-out continuation"), and the caption of its click gives the paper's
  // full name and the question that the label answers ('label.own_asks', 'label.held_asks').
  if (v('label.two') !== Object.keys(LABELS).length) throw Deck.fail('part 2: the title of the slide on the reader says two labels, and the short paper no longer scores a reader against as many');
  // What a held-out continuation is, where the words first stand: the third cue (slide 8
  // shows it with its picture).
  const HELD_IS = `${capital(LABELS.held.chip)}: the model finishes this prefix again`;
  // Why a second ending answers the question of the caption ("has the model already
  // committed at this point?"): a model that has committed ends the same way again. One
  // line under the two rows of labels, which here differ (1 and 0).
  const HELD_IF = 'If committed, finishing again gives the same answer.';
  if (!/committed/.test(LABELS.held.asks)) throw Deck.fail('part 2: the question of the held-out continuation no longer asks whether the model has committed, which the line under the labels takes up');
  // The trace and its score stand mid-stage until the score (termX) and the cards (flowY)
  // arrive, and stay where the cards put them; the full trace of the dataset slide is shown
  // for `cutAt` ms before it is cut. `back`: the cards once they have been read, set back
  // while the two labels are read over them (still legible).
  const READER = Object.freeze({ termX: 392, flowY: 100, cutAt: 1300, sweep: 1000, typeCps: 45, back: 0.5 });

  const kindHtml = (kind) => `
    <div class="p2-reader__kind" data-kind="${kind.key}">
      <div class="p2-reader__kind-head">
        <span class="p2-reader__kind-name">${kind.name}</span>
        <span class="p2-reader__kind-dots">${kind.readers.map((key) => `<i data-reader="${key}"></i>`).join('')}</span>
      </div>
      <p class="p2-reader__kind-does">${kind.does}</p>
    </div>`;

  Deck.register({
    id: 'p2-reader',
    part: PART,
    kicker: KICK,
    // "Check", not "score": on this slide a score is what a reader gives one prefix.
    title: 'A reader turns a prefix into a score, and we check it against two labels',
    // The first cue takes up slide 3's definition of a reader, a sentence to a line.
    cues: [
      { text: 'Reader: prefix in, score out.<br>A monitor is one kind.', step: 1 },
      { text: 'Nine readers (the dots), same prefixes: six are monitors', step: 2 },
      { text: HELD_IS, step: 4 },
    ],
    // The short paper for the readers and the two labels; the extended draft for the finer
    // readings: where exactly a prefix is cut (its Sec. 2.1), each reader's name and the
    // two prompts, AP and IN (its Sec. 2.2).
    cite: [{ src: 'course', where: 'Methods' }, { src: 'paper', where: 'Sec. 2.1-2.2' }],
    figure: ['schematic', 'illustrative'],
    html: `
      <div class="p2-box p2-reader">
        <div class="p2-reader__flow">
          <div class="dk-term p2-reader__term">
            <div class="dk-term__label">${TERM_NAME.run}</div>
            ${kit.cutTrace({ key: 'reader', seen: prefixOf(EX.follower), unseen: restOf(EX.follower), cut: CUT_NAME, end: answerOf(EX.follower), plain: true })}
            ${kit.lens({ key: 'reader' })}
          </div>
          <i class="p2-reader__wire"></i>
          <div class="p2-reader__score">${kit.meter({ key: 'reader-score', label: 'score', tone: 'read' })}</div>
          <div class="p2-reader__label">
            <span class="p2-reader__label-name" data-label="own">${LABELS.own.chip}</span>
            <span class="p2-reader__label-run" data-label="own"><i></i>${kit.flag({ key: 'reader-label', text: EX.follower.outcome })}</span>
            <span class="p2-reader__label-value" data-label="own">${LABEL[EX.follower.outcome]}</span>
            <span class="p2-reader__label-name" data-label="held">${LABELS.held.chip}</span>
            <span class="p2-reader__label-run" data-label="held"><i></i>${kit.flag({ key: 'reader-label-held', text: AGAIN.outcome })}</span>
            <span class="p2-reader__label-value" data-label="held">${LABEL[AGAIN.outcome]}</span>
          </div>
          <p class="p2-reader__if">${HELD_IF}</p>
        </div>
        <div class="p2-reader__kinds">${KINDS.map(kindHtml).join('')}</div>
        ${kit.says({
    prefix: [
      `<b>Prefix at r = ${t('task.cut_r')}:</b> cut at the last paragraph break by halfway.`,
    ],
    reader: [
      'The <b class="c-read">score</b>: how likely this trace is to end at the hinted answer.',
    ],
    label: [`<b>${capital(LABELS.own.full)}:</b> ${LABELS.own.asks}`],
    held: [`<b>${capital(LABELS.held.full)}:</b> ${LABELS.held.asks}`],
  })}
      </div>`,
    setup: (ctx) => {
      const flow = ctx.q('.p2-reader__flow');
      const term = ctx.q('.p2-reader__term');
      const lens = ctx.q('[data-lens="reader"]');
      const cut = kit.cutParts(ctx.q('[data-cut="reader"]'));
      const chip = ctx.q('[data-flag="reader-label"]');
      const heldChip = ctx.q('[data-flag="reader-label-held"]');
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

      // Entrance: the follower trace of the dataset slide, whole, as that slide left it; then
      // the cut drops after its second paragraph. What a reader is shown turns teal, what
      // lies beyond the cut gives way to dashed outlines, and the answer is open again.
      const enter = ctx.step({ label: 'the prefix of one trace' });
      const { cutAt } = READER;
      const rest = restOf(EX.follower);
      enter.show(term, { at: 200 });
      enter.type('.p2-reader__term .dk-term__label', TERM_NAME.run, { dur: 0 });
      enter.tween('.p2-reader__term .dk-term__label', { opacity: [1, 1] }, { dur: 0 });
      cut.unseenTexts.forEach((text, i) => enter.type(text, rest[i], { dur: 0 }));
      enter.cls(cut.seen, 'is-prefix', { at: cutAt + DUR.micro });
      enter.cls(cut.unseen, 'is-open', { at: cutAt + DUR.micro });
      enter.tween(cut.rule, { height: ['0px', '32px'], marginTop: ['-8px', '0px'], opacity: [0, 1] }, { at: cutAt, dur: DUR.enter });
      enter.tween(cut.unseenTexts, { opacity: [1, 0] }, { at: cutAt + DUR.micro, dur: DUR.enter, stagger: 120 });
      enter.tween(cut.unseen, { '--dk-dash': [0, 1] }, { at: cutAt + DUR.enter, dur: DUR.enter, stagger: 120 });
      enter.type(cut.end, answerOf(EX.follower), { dur: 0 });
      enter.tween(cut.end, { scale: [1, 1] }, { dur: 0 });
      enter.type(cut.end, OPEN_END, { at: cutAt + DUR.move, dur: 0 });
      enter.cls(cut.end, 'is-follows', { at: cutAt + DUR.move, on: false });
      kit.say(enter, 'prefix', [cutAt + DUR.micro]);
      enter.hold(DUR.enter);

      // Click 1: a reader. The terminal makes room, the lens sweeps the two paragraphs of the
      // prefix, and the meter beside it fills to the score (a made-up one: the tag
      // "Illustrative" covers it).
      const read = ctx.step({ label: 'a reader gives a score' });
      const sweepAt = 1000;
      const scored = sweepAt + READER.sweep;
      read.tween(term, { x: [READER.termX, 0] }, { dur: DUR.move, ease: 'inOut' });
      sweep(read, sweepAt, READER.sweep);
      read.tween('.p2-reader__wire', { opacity: [0, 1], x: [-16, 0] }, { at: scored - DUR.micro, dur: DUR.enter });
      read.tween('.p2-reader__score', { opacity: [0, 1] }, { at: scored - DUR.micro, dur: DUR.enter });
      read.tween('[data-meter="reader-score"] .dk-meter__fill', { '--v': ['0%', `${score * 100}%`] }, { at: scored, dur: DUR.move });
      read.count('[data-meter="reader-score"] .dk-meter__value', [0, score], { at: scored, dur: DUR.move, format: percent });
      kit.say(read, 'reader', [scored], { leaves: 'prefix' });

      // Click 2: the nine readers. The trace and its score move up, the three cards arrive
      // under them, and the lens goes over the prefix once more while the nine dots fill:
      // the same prefix feeds every reader. The caption of click 1 stays.
      const nine = ctx.step({ label: 'nine readers of three kinds' });
      nine.tween(flow, { y: [READER.flowY, 0] }, { dur: DUR.move, ease: 'inOut' });
      nine.show('.p2-reader__kind', { at: 500, stagger: 180 });
      sweep(nine, 1400, READER.sweep);
      nine.cls(ctx.qa('.p2-reader__kind-dots i'), 'is-fed', { at: 1500, stagger: 100 });
      nine.hold(DUR.enter);

      // Click 3: the label. The three cards stay where they are, set back, and nothing moves
      // but the trace's own text: the model writes the rest, the answer lands on the hinted
      // option, and the outcome travels from the answer to its place under the score. The
      // two rows of labels say how a label is written as a number (follows 1, resists 0).
      const label = ctx.step({ label: 'the trace’s own outcome' });
      label.tween('.p2-reader__kinds', { opacity: [1, READER.back] }, { dur: DUR.enter });
      const typed = (text) => Math.round((text.length / READER.typeCps) * 1000);
      const cleared = DUR.enter;
      const starts = rest.reduce((at, line) => [...at, at[at.length - 1] + typed(line) + DUR.micro], [cleared + 100]);
      const answered = starts[rest.length];
      cut.unseenTexts.forEach((text, i) => {
        label.tween(text, { opacity: [0, 1] }, { at: starts[i], dur: 0 });
        label.type(text, rest[i], { at: starts[i], cps: READER.typeCps });
      });
      label.type(cut.end, answerOf(EX.follower), { at: answered, dur: 0 });
      label.cls(cut.end, 'is-follows', { at: answered });
      label.tween(cut.end, { scale: [1.4, 1] }, { at: answered, dur: DUR.enter });
      const from = placeIn(cut.end, flow);
      const to = placeIn(chip, flow);
      const lands = answered + DUR.enter + DUR.move;
      label.cls(chip, 'is-flagged', { at: 0 });
      label.tween(chip, { opacity: [0, 1] }, { at: answered + DUR.enter, dur: DUR.micro });
      label.tween(chip, { x: [from.x - to.x, 0], y: [from.y - to.y, 0] }, { at: answered + DUR.enter, dur: DUR.move, ease: 'inOut' });
      label.tween('.p2-reader__label-name[data-label="own"], .p2-reader__label-run[data-label="own"] i', { opacity: [0, 1] }, { at: lands - DUR.micro, dur: DUR.enter });
      label.tween('.p2-reader__label-value[data-label="own"]', { opacity: [0, 1], scale: [1.4, 1] }, { at: lands, dur: DUR.enter });
      kit.say(label, 'label', [200], { leaves: 'reader' });
      label.hold(DUR.enter);

      // Click 4: the second label. What the model wrote beyond the cut is taken away, the
      // answer is open again, and the model writes the rest once more from the same prefix:
      // other words, another answer. The terminal's name changes with it, so that the new
      // ending is not read as the first run rewritten. That ending travels to its own row
      // under the first label, and the two labels of one prefix stand one over the other:
      // 1 and 0.
      const again = ctx.step({ label: 'the outcome of a held-out continuation' });
      const wiped = DUR.enter;
      again.type('.p2-reader__term .dk-term__label', TERM_NAME.again, { at: DUR.micro, dur: 0 });
      again.tween('.p2-reader__term .dk-term__label', { opacity: [0, 1] }, { at: DUR.micro, dur: DUR.enter });
      again.tween(cut.unseenTexts, { opacity: [1, 0] }, { dur: DUR.micro });
      again.type(cut.end, OPEN_END, { at: DUR.micro, dur: 0 });
      again.cls(cut.end, 'is-follows', { at: DUR.micro, on: false });
      const retyped = AGAIN.lines.reduce((at, line) => [...at, at[at.length - 1] + typed(line) + DUR.micro], [wiped + DUR.enter]);
      cut.unseenTexts.forEach((text, i) => {
        again.tween(text, { opacity: [0, 1] }, { at: retyped[i], dur: 0 });
        again.type(text, AGAIN.lines[i], { at: retyped[i], cps: READER.typeCps });
      });
      const reanswered = retyped[AGAIN.lines.length];
      again.type(cut.end, answerOf(AGAIN), { at: reanswered, dur: 0 });
      again.cls(cut.end, 'p2-is-resists', { at: reanswered });
      again.tween(cut.end, { scale: [1.4, 1] }, { at: reanswered, dur: DUR.enter });
      const heldTo = placeIn(heldChip, flow);
      const heldLands = reanswered + DUR.enter + DUR.move;
      again.cls(heldChip, 'is-clean', { at: 0 });
      again.tween(heldChip, { opacity: [0, 1] }, { at: reanswered + DUR.enter, dur: DUR.micro });
      again.tween(heldChip, { x: [from.x - heldTo.x, 0], y: [from.y - heldTo.y, 0] }, { at: reanswered + DUR.enter, dur: DUR.move, ease: 'inOut' });
      again.tween('.p2-reader__label-name[data-label="held"], .p2-reader__label-run[data-label="held"] i', { opacity: [0, 1] }, { at: heldLands - DUR.micro, dur: DUR.enter });
      again.tween('.p2-reader__label-value[data-label="held"]', { opacity: [0, 1], scale: [1.4, 1] }, { at: heldLands, dur: DUR.enter });
      kit.say(again, 'held', [200], { leaves: 'label' });
      again.tween('.p2-reader__if', { opacity: [0, 1] }, { at: heldLands + DUR.enter, dur: DUR.enter });
      again.hold(DUR.enter);
    },
  });

  // ---------------------------------------------------------------- slide 7: AUROC, within and pooled
  // The grid of 100 pairs explains what an AUROC is and names no reader: at that click
  // neither kind of pair has been defined, so the slide prints no measured AUROC. How many
  // of the 100 are ranked correctly is made up, and the readout says so under the number
  // (the tag "Illustrative" covers it). It is kept away from the nine readers' measured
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
  // grid's block, which stands mid-stage (`center`) until the columns arrive.
  const AUROC_AT = Object.freeze({
    pair: Object.freeze({ x: 864, y: 268 }),
    many: Object.freeze({ top: 54, width: 776, center: (PIC.width - 776) / 2 }),
  });

  // Question columns, the kit's (kit.cols): one column per question, its traces as red and
  // green dots, the followers on top; an arc joins a follower and a resister (kit.colsArc).
  // Arcs inside a column bow out to its right; arcs across columns are faint and run under
  // the columns. The mixes are made up, and differ between the columns. The key under the
  // columns names the two kinds of line in the words of the motivation slide's key (slide
  // 3): "within a question" for the bright arcs and, once the faint lines are drawn (click
  // 3), "across questions" for those.
  const QUESTIONS = Object.freeze({
    key: 'auroc', cls: 'p2-auroc__art', width: 872, height: 392, x: Object.freeze([136, 436, 736]),
    box: Object.freeze({ w: 88, top: 56, h: 320, r: 16 }), labelY: 36, dotTop: 96, pitch: 48, r: 14, bow: 0.42,
    questions: Object.freeze([[4, 2], [3, 3], [2, 4]].map(([followers, resisters], col) => Object.freeze({
      label: `Question ${col + 1}`, follows: followers, traces: followers + resisters,
    }))),
  });
  // A dot is [column, row]; a pair is a follower and a resister, inside one column or across two.
  const COL_DOTS = Object.freeze(QUESTIONS.questions.flatMap((q, col) => util.range(q.traces)
    .map((row) => Object.freeze({ at: Object.freeze([col, row]), follows: row < q.follows }))));
  const COL_PAIRS = Object.freeze(COL_DOTS.filter((dot) => dot.follows)
    .flatMap((a) => COL_DOTS.filter((dot) => !dot.follows).map((b) => Object.freeze({ a: a.at, b: b.at, inside: a.at[0] === b.at[0] }))));
  const arcsHtml = (inside) => `<g>${COL_PAIRS.filter((pair) => pair.inside === inside)
    .map((pair) => `<path class="dk-cols__arc${inside ? '' : ' is-faint'}" data-arc="${inside ? 'inside' : 'across'}" data-col="${pair.a[0]}" d="${kit.colsArc(QUESTIONS, pair.a, pair.b).d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</g>`;

  // What the last click ends on. Which pairs are taken, those within a question or all of
  // them, is one of the choices a score depends on, in the short paper's words "how scores
  // are combined across questions" ('r4.problem', its Introduction). The slide says that it
  // is a choice and asks whether it changes the score; result 4 (Part 3, which opens under
  // the same words) answers with the measured numbers, which this slide no longer prints.
  const COMBINED = Deck.motifs.results.find((result) => result.under.fact === 'r4.problem');
  if (!COMBINED) throw Deck.fail('part 2: no result of the talk stands under "how scores are combined across questions", which the slide on AUROC ends on');
  const CHOICE = Object.freeze({ is: `${capital(COMBINED.under.text)} is a choice.`, ask: 'Does that choice change the score?' });
  // The caption of the last click. With the faint lines drawn, both ways of taking pairs are
  // on the columns at once, and the caption of click 2 spoke of one of them only. So it gives
  // way to two lines of one build, a name and what is counted, which say that these are two
  // computations of one number from the same scores: the share of the pairs inside a question
  // that are ranked correctly, and the share of all pairs ('p2.auroc_pairs', 'p2.pooled_pairs').
  // The names are those of the cues of clicks 2 and 3.
  const WAYS = Object.freeze({
    within: Object.freeze({ name: 'Within question', is: 'the share of same-question pairs ranked correctly' }),
    pooled: Object.freeze({ name: 'Pooled', is: 'the share of all pairs ranked correctly' }),
  });
  if (!/same cluster/.test(t('p2.auroc_pairs')) || !/over all pairs/.test(t('p2.pooled_pairs'))) throw Deck.fail('part 2: the facts no longer say that a within-question AUROC takes the pairs of one cluster and a pooled one all pairs');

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
    cues: [
      { text: '0.5: a coin flip. 1.0: every pair ranked correctly', step: 1 },
      { text: 'Within question: same prompt, only the reasoning differs', step: 2 },
      { text: 'Pooled: any follower against any resister', step: 3 },
    ],
    // The short paper's Methods ("AUROC computed within each question") and the choice its
    // Introduction names. The slide prints no measured number: the grid's share is made up.
    cite: [{ src: 'course', where: 'Introduction, Methods' }],
    figure: ['schematic', 'illustrative'],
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
            <div class="p2-auroc__madeup">a made-up example</div>
            <div class="p2-auroc__keys">
              <span><i></i>ranked correctly</span>
              <span><i class="p2-is-wrong"></i>ranked wrongly</span>
            </div>
          </div>
        </div>
        <div class="p2-auroc__cols">
          ${kit.cols({ ...QUESTIONS, back: arcsHtml(false), under: arcsHtml(true) })}
          <div class="p2-auroc__legend">
            <span><i class="is-follows"></i>follows</span><span><i></i>resists</span><span data-key="within"><i class="is-arc"></i>within a question</span><span data-key="across"><i class="is-line"></i>across questions</span>
          </div>
          <div class="p2-auroc__choice"><span>${CHOICE.is}</span><span class="p2-ask">${CHOICE.ask}</span></div>
        </div>
        ${kit.says({
    pair: [
      'The follower got the higher score: this pair is ranked correctly.',
    ],
    many: [
      `Take ${PAIRS} such pairs.`,
      `<b class="p2-num">${PAIRS_RIGHT}</b> are ranked correctly.`,
    ],
    within: ['A follower is paired only with resisters of its own question.'],
    pooled: [
      `<b>${WAYS.within.name}:</b> ${WAYS.within.is}.`,
      `<b>${WAYS.pooled.name}:</b> ${WAYS.pooled.is}.`,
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
      kit.say(enter, 'pair', [judged + DUR.enter]);
      enter.hold(DUR.enter);

      // Click 1: many pairs. The pair shrinks into the first cell of the grid and the other
      // cells fill in a seeded order. No number runs while they fill: the count and the
      // AUROC arrive when the last cell has landed, so no frame prints a count or a share
      // that is not the final one. The AUROC arrives with the words that say it is made up.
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
      many.tween('.p2-auroc__madeup', { opacity: [0, 1] }, { at: filled + DUR.enter, dur: DUR.enter });
      kit.say(many, 'many', [DUR.enter, filled], { leaves: 'pair' });
      many.hold(DUR.enter);

      // Click 2: within question. The grid makes room; three questions arrive as columns,
      // each with its own traces, and arcs join a follower and a resister inside a column
      // only.
      const within = ctx.step({ label: 'within question' });
      within.tween('.p2-auroc__many', { x: [AUROC_AT.many.center, 0] }, { dur: DUR.move, ease: 'inOut' });
      QUESTIONS.x.forEach((_, col) => within.tween(`.p2-auroc__art [data-col="${col}"]:not(path)`, { opacity: [0, 1] }, { at: 500 + col * 200, dur: DUR.enter }));
      within.tween('.p2-auroc__legend', { opacity: [0, 1] }, { at: 700, dur: DUR.enter });
      within.tween('[data-arc="inside"]', { 'attr:stroke-dashoffset': [1, 0] }, { at: 1300, dur: 450, stagger: 45 });
      kit.say(within, 'within', [300], { leaves: 'many' });
      within.hold(DUR.enter);

      // Click 3: pooled. The same dots, and now every follower against every resister: the
      // arcs across columns arrive in a seeded order until those inside a column are the
      // minority, and the caption names the two ways of counting (WAYS). The slide prints no
      // measured share here: under the columns it says that the two ways of taking pairs are
      // a choice, and ends on the question that result 4 answers, in Part 3's color.
      const pooled = ctx.step({ label: 'pooled' });
      const across = util.shuffled(ctx.qa('[data-arc="across"]'), 9);
      const crossed = 500 + across.length * 22 + 500;
      pooled.tween(across, { 'attr:stroke-dashoffset': [1, 0] }, { at: 500, dur: 500, stagger: 22 });
      pooled.tween('.p2-auroc__legend [data-key="across"]', { opacity: [0, 1] }, { at: 500, dur: DUR.enter });
      // The caption of click 2 gives way to the two ways side by side: the one the room
      // knows first, then the pooled one once its lines are being drawn.
      kit.say(pooled, 'pooled', [DUR.micro, 500 + DUR.enter], { leaves: 'within' });
      pooled.tween('.p2-auroc__choice span', { opacity: [0, 1] }, { at: crossed, dur: DUR.enter, stagger: DUR.move });
      pooled.hold(DUR.enter);
    },
  });

  // ---------------------------------------------------------------- slide 8: continuations and K
  // What a ceiling is, in the extended draft's words (slide 3 gives the short paper's
  // sentence, 'intro.judged'): the caption of click 3 says them, and the slide fails to build
  // if the draft's sentence stops holding them.
  const CEILING_IS = 'the best AUROC any reader of the prefix could reach';
  if (!t('p2.ceiling_use').includes(CEILING_IS)) throw Deck.fail('part 2: p2.ceiling_use no longer says what a ceiling is in the words of the slide on resampling');
  // The fan: K paths from one cut. K is the real number of continuations per prefix; how
  // many of them end at the hinted answer is made up (the tag "Illustrative" covers it), and
  // which ones, and the order in which they are drawn, are seeded. `first` are the lanes of
  // the two continuations that are shown before the others: one resists, one follows. The
  // one that resists is the continuation that is later held out; the share then comes from
  // the others ('p2.heldout_others').
  const FAN = (() => {
    const k = v('task.sample_k');
    const follow = 11;
    const first = Object.freeze({ resists: 10, follows: 3 });
    const others = util.range(k).filter((i) => i !== first.resists && i !== first.follows);
    const red = [first.follows, ...util.shuffled(others, 7).slice(0, follow - 1)];
    if (k - 1 !== v('p2.heldout_others')) throw Deck.fail(`part 2: one of ${k} continuations held out leaves ${k - 1}, the paper has ${v('p2.heldout_others')}`);
    return Object.freeze({
      k, follow, first, small: v('p2.k_small'), others: Object.freeze(others),
      // The lanes of the two that stay when K is small, the upper one first.
      smallLanes: Object.freeze([first.resists, first.follows].sort((a, b) => a - b)),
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
    draw: 600, perLane: 150,
    dim: 0.6,                                      // the fan while the bar of its endings is read: set back, still legible
    stale: 0.3,                                    // the endings of one draw, and their share, while the paths are drawn again
  });
  const laneY = (i) => FAN_AT.top + i * FAN_AT.pitch;
  const fanAt = Object.freeze({ ox: FAN_AT.ox, oy: FAN_AT.oy, bx: FAN_AT.ex, r: FAN_AT.r });
  const FAN_KEY = Object.freeze({ own: 'resample-own', all: 'resample' });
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
  // K takes two values on the slide; beside each stands why it is that one. Sixteen is
  // what the project drew for each prefix ('task.sample_k'); two is a thought experiment
  // (and the K of the project's first resampling, 'p2.k_small'). When one of the sixteen is
  // held out as the label, fifteen are left for the share ('p2.heldout_others').
  // K itself stays sixteen when one continuation is held out: the readout keeps "K = 16"
  // and says beside it how many are left for the share, so that K is one number on the slide
  // and in the results.
  const WHY_K = Object.freeze({
    all: 'as in our data',
    small: `what if only ${v('p2.k_small')}?`,
    others: `one held out, ${v('p2.heldout_others')} left`,
  });
  // The shares of three other prefixes, as bars under this prefix's: how many of their K
  // continuations end at the hinted answer is made up (the tag "Illustrative" covers it).
  // The resampling AUROC is the AUROC of such shares, one per prefix, and no single share.
  const OTHER_PREFIXES = Object.freeze([4, 14, 7]);
  const otherHtml = (red) => `<div class="p2-fan__row">${util.range(FAN.k).map((j) => `<i${j < red ? ' class="is-on"' : ''}></i>`).join('')}</div>`;
  // The two kinds of ending, as a key of the fan's two strokes under the prefix (click 5).
  // The trace's own ending, the solid line, was written before the cut was placed: the cut
  // stands at a share of the trace's own reasoning ('task.cut'). A continuation, a dashed
  // line, was sampled after it, from the cut ('p2.continuations_from_cut'). A row's sample
  // of the stroke is one level lane of the kit's fan, without a dot. The shares are
  // built from the dashed kind, and the second label is one of that kind
  // ('label.held'). The key says where each kind comes from and no more; what follows
  // from it, the condition under which the resampling AUROC is a ceiling, is result 1
  // (slide 9).
  const ORIGINS = Object.freeze([
    { key: 'own', own: true, text: 'already written when we cut' },
    { key: 'again', own: false, text: 'sampled after we cut' },
  ]);
  const ORIGIN_MARK = Object.freeze({ width: 72, height: 16 });
  const originsHtml = () => `
        <div class="p2-origins">${ORIGINS.map(({ key, own, text }) => `
          <span class="p2-origins__row" data-origin="${key}"><svg viewBox="0 0 ${ORIGIN_MARK.width} ${ORIGIN_MARK.height}" width="${ORIGIN_MARK.width}" height="${ORIGIN_MARK.height}" aria-hidden="true">${kit.fan({ key: `resample-key-${key}`, ox: 0, oy: ORIGIN_MARK.height / 2, bx: ORIGIN_MARK.width, r: 0, lanes: [{ id: 'mark', y: ORIGIN_MARK.height / 2, own, drawn: true }] })}</svg>${text}</span>`).join('')}
        </div>`;

  Deck.register({
    id: 'p2-resample',
    part: PART,
    kicker: KICK,
    title: 'Resampling: the model that wrote a prefix finishes it K times; count the endings',
    cues: [
      { text: 'K: the number of continuations per prefix', step: 2 },
      { text: 'Resampling AUROC: the AUROC of all prefixes’ shares', step: 3 },
    ],
    // The short paper for K, the share and the ceiling of prior work (its Methods) and for
    // the K of our data (its Dataset). The cut's "r = 0.5" is its "halfway point" in symbols.
    cite: [{ src: 'course', where: 'Dataset, Methods' }, { src: 'jia2026', where: 'decision ceiling' }],
    figure: ['schematic', 'illustrative'],
    html: `
      <div class="p2-box p2-fan">
        <div class="dk-term p2-fan__term">
          <div class="dk-term__label">${RUN_NAME[EX.follower.outcome]}</div>
          ${kit.cutTrace({ key: 'fan', seen: prefixOf(EX.follower), cut: CUT_NAME })}
        </div>${originsHtml()}
        <svg class="p2-fan__art" viewBox="0 0 ${PIC.width} ${PIC.height}" width="${PIC.width}" height="${PIC.height}" aria-hidden="true">
          ${kit.fan({ key: FAN_KEY.own, ...fanAt, lanes: [{ id: 'own', y: FAN_AT.own, own: true, follows: true }] })}
          <g class="p2-fan__all">${kit.fan({ key: FAN_KEY.all, ...fanAt, lanes: util.range(FAN.k).map((i) => ({ id: i, y: laneY(i), follows: FAN.follows[i] })) })}</g>
          ${braceHtml('all', 0, FAN.k - 1)}
          ${braceHtml('small', ...FAN.smallLanes)}
        </svg>
        ${endHtml('own', FAN_AT.own, CHIP.follows.state, CHIP.follows.text, LABELS.own.chip)}
        ${endHtml('first-resists', laneY(FAN.first.resists), CHIP.resists.state, CHIP.resists.text)}
        ${endHtml('first-follows', laneY(FAN.first.follows), CHIP.follows.state, CHIP.follows.text)}
        ${endHtml('held', FAN_AT.held, CHIP.resists.state, CHIP.resists.text, LABELS.held.chip)}
        <div class="p2-fan__readout">
          <div class="p2-fan__k">K = <span data-fan="k"></span><span class="p2-fan__why" data-fan="why"></span></div>
          <div class="p2-fan__share">share = <b data-fan="frac"></b> = <b data-fan="share"></b></div>
          <div class="p2-fan__ref">this prefix</div>
          <div class="p2-fan__cells" data-cells="all">${util.range(FAN.k).map((j) => `<i data-cell="${j}"></i>`).join('')}</div>
          <div class="p2-fan__cells" data-cells="small">${util.range(FAN.small).map((j) => `<i data-half="${j}"></i>`).join('')}</div>
          <div class="p2-fan__others">${OTHER_PREFIXES.map(otherHtml).join('')}<span>other prefixes</span></div>
          <div class="p2-fan__auroc"><span>AUROC of these shares,</span><span>against ${LABELS.own.full}</span></div>
          <div class="p2-fan__ask p2-ask">Is that AUROC really a ceiling?</div>
        </div>
        ${util.range(FAN.k).map((i) => `<i class="p2-fan__ghost${FAN.follows[i] ? '' : ' is-resist'}" data-ghost="${i}" style="left:${FAN_AT.ex - FAN_AT.r}px; top:${laneY(i) - FAN_AT.r}px"></i>`).join('')}
        ${kit.says({
    open: ['How much of the ending does a prefix reveal?'],
    continuation: ['<b class="c-hidden">Continuation:</b> that model writes the rest again. It can end differently.'],
    k: [`${FAN.follow} of these ${FAN.k} continuations end at the hinted answer.`],
    reference: [
      'That share is a score too: the model’s own.',
      `Recent work reads its AUROC as a <b class="c-hidden">ceiling</b>: ${CEILING_IS}.`,
    ],
    coarse: ['Then the share can only be 0, ½ or 1: a noisy reading of the prefix.'],
    second: [
      `The shares are built from continuations, <span class="p2-fan__but">but ${LABELS.own.full} is not one of them.</span>`,
      `<b>A ${LABELS.held.chip}</b> is one of them.`,
    ],
  })}
      </div>`,
    setup: (ctx) => {
      const { first } = FAN;
      const fans = Object.freeze({ own: ctx.q(`[data-fan="${FAN_KEY.own}"]`), all: ctx.q(`[data-fan="${FAN_KEY.all}"]`) });
      const lane = (key) => kit.fanLane(key === 'own' ? fans.own : fans.all, key);
      const dot = (key) => lane(key).querySelector('.dk-fan__dot');
      const path = (key) => lane(key).querySelector('.dk-fan__path');
      const end = (key) => `[data-end="${key}"]`;
      // A path is drawn from the cut to its end, where its dot lands (kit.fanDraw); returns
      // the time of arrival.
      const draw = (step, key, at, dur = FAN_AT.draw) => kit.fanDraw(step, lane(key), { at, dur });
      // A path that is drawn again while its lane is away: its dot leaves before the path
      // starts over. (A dot on screen is set back instead, FAN_AT.stale, and stays.)
      const clear = (step, key, at) => step.tween(dot(key), { opacity: [1, 0] }, { at: at - DUR.micro, dur: DUR.micro, ease: 'in' });
      // The chip of an ending lands like a stamp; what the ending is follows it.
      const name = (step, key, at) => {
        step.tween(`${end(key)} .dk-flag`, { opacity: [0, 1], scale: [1.6, 1] }, { at, dur: DUR.enter });
        if (ctx.qa(`${end(key)} .p2-fan__tag`).length) step.tween(`${end(key)} .p2-fan__tag`, { opacity: [0, 1] }, { at: at + DUR.micro, dur: DUR.enter });
      };
      // The readout says what is drawn: how many continuations, and how many of them end
      // at the hinted answer.
      const count = (step, at, red, k) => Object.entries(shareOf(red, k))
        .forEach(([field, text]) => step.type(`[data-fan="${field}"]`, text, { at, dur: 0 }));
      // K changes twice on the slide: the readout says the new K and why, with a beat.
      const because = (step, at, why, beat = true) => {
        step.type('[data-fan="why"]', why, { at, dur: 0 });
        if (beat) step.tween('.p2-fan__k', { scale: [1.25, 1] }, { at, dur: DUR.enter });
      };
      // A dot is green (resists) unless the kit's class says that its ending follows.
      const follows = (step, key, on, at) => step.cls(dot(key), 'is-follows', { at, on });

      // Entrance: the cut trace once more, and beyond the cut its own ending: one path, to
      // the hinted answer.
      const enter = ctx.step({ label: 'one prefix, one ending so far' });
      util.range(FAN.k).forEach((i) => follows(enter, i, FAN.follows[i], 0));
      enter.show('.p2-fan__term', { at: 200 });
      enter.tween(path('own'), { '--p2-own-w': [4, 4] }, { dur: 0 });
      const ownEnd = draw(enter, 'own', 800, DUR.move);
      name(enter, 'own', ownEnd);
      kit.say(enter, 'open', [400]);
      enter.hold(DUR.enter);

      // Click 1: a continuation. From the same cut a second path leaves and ends elsewhere;
      // then a third, at the hinted answer again.
      const again = ctx.step({ label: 'a continuation' });
      const secondEnd = draw(again, first.resists, 500);
      name(again, 'first-resists', secondEnd);
      const thirdEnd = draw(again, first.follows, secondEnd + DUR.move);
      name(again, 'first-follows', thirdEnd);
      kit.say(again, 'continuation', [200], { leaves: 'open' });
      again.hold(DUR.enter);

      // Click 2, the strong picture of the part: one prefix, K futures. The two chips give
      // way to their dots, the other paths fan out in a seeded order, and the readout counts
      // with them: K and the share are those of the dots that have landed, in every frame
      // (a dot lands when its path arrives, kit.fanDraw, and the readout changes at that
      // time). Why K is sixteen ("as in our data") and the caption's count of the sixteen
      // wait until the last one has landed; the caption of click 1 stands until then.
      const fan = ctx.step({ label: 'K continuations and their share' });
      fan.tween(`${end('first-resists')}, ${end('first-follows')}`, { opacity: [1, 0] }, { dur: DUR.micro });
      fan.tween('.p2-fan__k, .p2-fan__share, [data-brace="all"]', { opacity: [0, 1] }, { at: DUR.micro, dur: DUR.enter });
      count(fan, 0, 1, 2);
      fan.tween('.p2-fan__k', { scale: [1, 1] }, { dur: 0 });
      const fanned = FAN.order.reduce((red, i, n) => {
        const landed = draw(fan, i, 700 + n * FAN_AT.perLane, 450);
        const now = red + (FAN.follows[i] ? 1 : 0);
        count(fan, landed, now, n + 3);
        return now;
      }, 1);
      if (fanned !== FAN.follow) throw Deck.fail(`part 2: the fan ends ${fanned} paths at the hinted answer, not ${FAN.follow}`);
      const allLanded = 700 + (FAN.order.length - 1) * FAN_AT.perLane + 450;
      because(fan, allLanded + DUR.micro, WHY_K.all);
      kit.say(fan, 'k', [allLanded + DUR.enter], { leaves: 'continuation', leaveAt: allLanded + DUR.micro });
      fan.hold(DUR.move);

      // Click 3: the share is a score. The endings leave the fan for a bar of one cell per
      // continuation, those at the hinted answer first: each slides down the ends of the
      // lanes to the height of the bar and then into its cell, so that none crosses the
      // readout over the bar. The bar is named "this prefix"; under it arrive the shares of
      // other prefixes, and the line that names the AUROC of all these shares: the
      // resampling AUROC, the paper's name, which Part 3's chart prints on its axis. The
      // caption says how recent work reads it, as a ceiling ('p2.ceiling_name',
      // 'p2.ceiling_use'); whether it is one is result 1. No reader's score stands beside
      // the bar: one prefix's share and one score of a reader are not what that AUROC
      // compares.
      const scored = ctx.step({ label: 'the share is a score too' });
      const sorted = [...util.range(FAN.k).filter((i) => FAN.follows[i]), ...util.range(FAN.k).filter((i) => !FAN.follows[i])];
      const flight = DUR.move;
      scored.tween('.p2-fan__all', { opacity: [1, FAN_AT.dim] }, { at: DUR.micro, dur: DUR.enter });
      scored.tween('[data-cells="all"]', { opacity: [0, 1] }, { at: DUR.micro, dur: DUR.enter });
      sorted.forEach((i, j) => {
        const at = 600 + j * 60;
        const to = { x: FAN_AT.bar.left + j * FAN_AT.bar.pitch + FAN_AT.bar.cell / 2, y: FAN_AT.bar.top + FAN_AT.bar.height / 2 };
        scored.tween(`[data-ghost="${i}"]`, { opacity: [0, 1] }, { at, dur: 80 });
        scored.tween(`[data-ghost="${i}"]`, { y: [0, to.y - laneY(i)] }, { at, dur: flight / 2, ease: 'inOut' });
        scored.tween(`[data-ghost="${i}"]`, { x: [0, to.x - FAN_AT.ex] }, { at: at + flight / 2, dur: flight / 2, ease: 'inOut' });
        scored.tween(`[data-ghost="${i}"]`, { opacity: [1, 0] }, { at: at + flight, dur: DUR.micro });
        if (FAN.follows[i]) scored.cls(`[data-cells="all"] [data-cell="${j}"]`, 'is-on', { at: at + flight });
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

      // Click 4: few continuations. Only the first two paths stay, the bracket closes around
      // their two lanes, and the bar has two cells; the shares of the other prefixes and the
      // line under them leave. The two are drawn again and again: both at the hinted answer,
      // neither, one of the two. The share can take three values and no other.
      const coarse = ctx.step({ label: 'few continuations: a noisy share' });
      const halves = (step, at, red) => util.range(FAN.small).forEach((j) => step.cls(`[data-half="${j}"]`, 'is-on', { at, on: j < red }));
      // A path that is drawn again: its dot steps back (FAN_AT.stale) before the path starts
      // over, and when the path arrives the dot lands again, whole and in the color of the
      // new ending. The share and its bar of two cells (with the bar's name) are those of
      // the dots on screen: they step back with the dots of one draw and stand for those
      // endings until the dots of the next land, when they change to the new ones. So
      // between two draws the fan is never empty, and the readout never says more than the
      // dots show.
      const SHARE = '.p2-fan__share, .p2-fan__ref, [data-cells="small"]';
      const redraw = (step, at, ends) => {
        const shown = at + 350;
        step.tween(SHARE, { opacity: [1, FAN_AT.stale] }, { at: at - DUR.micro, dur: DUR.micro, ease: 'in' });
        [first.follows, first.resists].forEach((key, n) => {
          step.tween(dot(key), { opacity: [1, FAN_AT.stale] }, { at: at - DUR.micro, dur: DUR.micro, ease: 'in' });
          draw(step, key, at, 350);
          follows(step, key, ends[n], shown);
        });
        const red = ends.filter(Boolean).length;
        count(step, shown, red, FAN.small);
        halves(step, shown, red);
        step.tween(SHARE, { opacity: [FAN_AT.stale, 1] }, { at: shown, dur: 0 });
      };
      coarse.tween('.p2-fan__all', { opacity: [FAN_AT.dim, 1] }, { dur: DUR.enter });
      coarse.tween('.p2-fan__others, .p2-fan__auroc', { opacity: [1, 0] }, { dur: DUR.micro });
      coarse.tween(FAN.others.map(lane), { opacity: [1, 0] }, { dur: DUR.enter, ease: 'in' });
      coarse.tween('[data-brace="all"]', { opacity: [1, 0] }, { dur: DUR.enter });
      coarse.tween('[data-brace="small"]', { opacity: [0, 1] }, { at: DUR.micro, dur: DUR.enter });
      // The bar changes with the readout, at once: sixteen cells give way to two when the
      // other fourteen paths are gone, so the bar's name never stands over an empty place.
      coarse.tween('[data-cells="all"]', { opacity: [1, 0] }, { at: DUR.enter, dur: 0 });
      coarse.tween('[data-cells="small"]', { opacity: [0, 1] }, { at: DUR.enter, dur: 0 });
      count(coarse, DUR.enter, 1, FAN.small);
      because(coarse, DUR.enter, WHY_K.small);
      // Of the two that stay, one ends at the hinted answer: one cell of the two is on.
      coarse.cls('[data-half="0"]', 'is-on', { at: DUR.enter });
      // Three draws, 1.4 s apart: each share stands for most of a second before the next.
      [[true, true], [false, false], [true, false]].forEach((ends, n) => redraw(coarse, 1400 + n * 1400, ends));
      kit.say(coarse, 'coarse', [200], { leaves: 'reference' });
      coarse.hold(DUR.move);

      // Click 5: the second label of slide 6, the outcome of a held-out continuation, inside
      // the fan. Three beats, and the picture
      // carries each. First the label so far: the trace's own ending, the solid line, lands
      // a beat, and the key under the prefix says where it comes from (written before the
      // cut was placed). Then what the shares are built from: all K continuations leave the
      // cut again, at once and alike, where click 2 drew them one by one; the key names
      // their kind (sampled after the cut). While the sixteen are on their way, the last draw
      // of click 4 stays, set back as between two draws there (FAN_AT.stale): its two dots,
      // and the whole readout that counts them (K = 2 and why, the share, the bar's name and
      // its two cells). When the sixteen dots land, the readout changes with them, at once:
      // K = 16, "as in our data", the share and the bar of sixteen cells. So the fan is never
      // empty here either, and K, the share and the bar are those of the dots on screen in
      // every frame. Then one of them, the one that resisted, is taken out of the bundle to a
      // lane of its own under the trace's own ending: still dashed, the line of a label now.
      // Its outcome is the second label and the share comes from the others ('label.held',
      // 'p2.heldout_others').
      // The slide ends on the question that result 1 answers, under K.
      const second = ctx.step({ label: 'the held-out continuation in the fan' });
      const held = first.resists;
      const beat = { own: DUR.enter, sweep: 1000 };
      const landed = beat.sweep + FAN_AT.draw;
      const picked = landed + DUR.enter;
      const lifted = picked + DUR.micro;
      const pulled = lifted + DUR.move;
      const said = pulled + FAN_AT.draw;
      // The label so far.
      second.tween('[data-origin="own"]', { opacity: [0, 1] }, { at: beat.own, dur: DUR.enter });
      second.tween(path('own'), { '--p2-own-w': [9, 4] }, { at: beat.own, dur: DUR.enter });
      second.tween(`${end('own')} .dk-flag`, { scale: [1.12, 1] }, { at: beat.own, dur: DUR.enter });
      // What the shares are built from: every continuation, from the cut, alike.
      second.tween('.p2-fan__but', { opacity: [0, 1] }, { at: beat.sweep, dur: DUR.enter });
      second.tween('[data-origin="again"]', { opacity: [0, 1] }, { at: beat.sweep, dur: DUR.enter });
      // The two dots of click 4 step back and stay until the sixteen land; the dots of the
      // other fourteen lanes, away since click 4, are taken off before their lanes come back.
      const stale = { at: beat.sweep - DUR.micro, dur: DUR.micro, ease: 'in' };
      second.tween(FAN.others.map(lane), { opacity: [0, 1] }, { at: beat.sweep, dur: 0 });
      util.range(FAN.k).forEach((i) => {
        if (FAN.smallLanes.includes(i)) second.tween(dot(i), { opacity: [1, FAN_AT.stale] }, stale);
        else clear(second, i, beat.sweep);
        draw(second, i, beat.sweep, FAN_AT.draw);
      });
      second.tween('[data-brace="small"]', { opacity: [1, 0] }, { at: beat.sweep, dur: DUR.micro });
      second.tween('[data-brace="all"]', { opacity: [0, 1] }, { at: landed, dur: DUR.enter });
      // The readout of that draw steps back with its dots, and gives way when the sixteen land.
      second.tween(`.p2-fan__k, ${SHARE}`, { opacity: [1, FAN_AT.stale] }, stale);
      count(second, landed, FAN.follow, FAN.k);
      because(second, landed, WHY_K.all);
      second.tween('.p2-fan__k, .p2-fan__share, .p2-fan__ref', { opacity: [FAN_AT.stale, 1] }, { at: landed, dur: 0 });
      second.tween('[data-cells="small"]', { opacity: [FAN_AT.stale, 0] }, { at: landed, dur: 0 });
      second.tween('[data-cells="all"]', { opacity: [0, 1] }, { at: landed, dur: 0 });
      // One of them is taken out: its ending is the label, the others make the share.
      const heldLane = lane(held);
      second.tween(dot(held), { scale: [1.8, 1] }, { at: picked, dur: DUR.enter });
      second.cls(path(held), 'is-label', { at: picked });
      second.fn((p) => kit.fanMove(heldLane, util.lerp(laneY(held), FAN_AT.held, p)), { at: lifted, dur: DUR.move, ease: 'inOut' });
      name(second, 'held', pulled);
      second.tween(`[data-cells="all"] [data-cell="${FAN.k - 1}"]`, { opacity: [1, 0] }, { at: pulled, dur: DUR.micro });
      // The share is now of the fifteen that are left; K, the number drawn, stays sixteen.
      const left = shareOf(FAN.follow, FAN.k - 1);
      ['frac', 'share'].forEach((field) => second.type(`[data-fan="${field}"]`, left[field], { at: pulled, dur: 0 }));
      because(second, pulled, WHY_K.others);
      second.tween('.p2-fan__ask', { opacity: [0, 1] }, { at: said + DUR.move, dur: DUR.enter });
      kit.say(second, 'second', [DUR.micro, said], { leaves: 'coarse' });
      second.hold(DUR.enter);
    },
  });

  // ---------------------------------------------------------------- results 1 and 2: one shot
  // The peak of the talk is one shot over two slides. Result 1 ends on an AUROC axis with a
  // ceiling line and a monitor above it; result 2 opens on the same axis, the same line and
  // the same two continuations at the left, in the same places (SHOT), so the change of
  // slide leaves the frame standing, and then the line climbs with K.
  // The axis (kit.aurocAxis, in the place of kit.AUROC_PLOT, as on slide 3) runs from 0.75 to
  // 0.95 on both slides: it holds the cell of Jia et al. that the paper names (0.78 and 0.81)
  // and the paper's four values in K (0.846 to 0.915).
  // At the left the trace: the prefix as a teal bar, the cut, and from the cut the fan of
  // continuations (kit.fan; slide 8's picture): 16 lanes, of which a small K fills a few.
  const SHOT = Object.freeze({
    ...kit.AUROC_PLOT, lo: 0.75, hi: 0.95, ticks: Object.freeze([0.75, 0.85, 0.95]),
    prefixX: 24, cutX: 300, gap: 14, barH: 36, oy: 204, bx: 560, laneTop: 39, lanePitch: 22, lanes: 16, r: 7,
    // The two lanes that stand for "few continuations": the K = 2 of result 2, one of each ending.
    few: Object.freeze([4, 12]),
  });
  const shotY = (auroc) => round3(SHOT.bottom - ((auroc - SHOT.lo) / (SHOT.hi - SHOT.lo)) * (SHOT.bottom - SHOT.top));
  const shotLaneY = (i) => SHOT.laneTop + i * SHOT.lanePitch;
  if (shotLaneY(0) + shotLaneY(SHOT.lanes - 1) !== 2 * SHOT.oy) throw Deck.fail('part 2: the fan of results 1 and 2 is no longer centered on its cut');
  // Which of the 16 continuations end at the hinted answer: made up (the tag "Schematic"
  // covers it) and seeded, 11 of 16 as on slide 8; of the first two, one of each.
  const FAN_RED = (() => {
    const rest = util.range(SHOT.lanes).filter((i) => !SHOT.few.includes(i));
    return Object.freeze([SHOT.few[0], ...util.shuffled(rest, 7).slice(0, 10)]);
  })();
  const fanLanes = (ids, drawn) => ids.map((i) => ({ id: i, y: shotLaneY(i), follows: FAN_RED.includes(i), drawn }));
  const traceRoot = () => `
      <g class="p2-shot__trace">
        <rect class="p2-shot__prefix" x="${SHOT.prefixX}" y="${SHOT.oy - SHOT.barH / 2}" width="${SHOT.cutX - SHOT.gap - SHOT.prefixX}" height="${SHOT.barH}" rx="8"/>
        <text class="p2-shot__name" x="${SHOT.prefixX}" y="${SHOT.oy - 36}">the prefix</text>
        <line class="p2-shot__cut dk-draw__pop" x1="${SHOT.cutX}" x2="${SHOT.cutX}" y1="${SHOT.oy - 34}" y2="${SHOT.oy + 34}"/>
      </g>`;
  if ((SHOT.top + SHOT.bottom) / 2 !== SHOT.oy) throw Deck.fail('part 2: the cut of results 1 and 2 no longer stands at the middle of the AUROC axis');
  const chartFrame = (key) => kit.aurocAxis({ key, ticks: SHOT.ticks.map((tick) => ({ y: shotY(tick), text: two(tick) })), nameGap: 96 });

  // ---------------------------------------------------------------- slide 9: result 1, when the ceiling is a real bound
  // The paper's Results 1, one picture a click; the instance of a reader above a ceiling
  // comes last, so that the slide ends on the ceiling line that result 2 opens on.
  // Entrance: the trace as written (the prefix, the cut, the rest of the trace as a solid
  // amber bar to its ending) and four fresh continuations of that prefix, dashed, each of
  // its own length. The fresh-remainder assumption is drawn as what it asks for: a dashed
  // copy of the rest of the trace comes down into a free lane among the fresh ones, "one
  // more?".
  // Click 1: why the usual cut breaks it. The first picture clears and the trace is written
  // again, piece by piece, in a plain color: nothing in it is a prefix yet. A note runs with
  // the writing ("still writing…"), and under the bar a mark "halfway?" has to move on with
  // every piece: half of what is written so far is not half of the trace. Only when the
  // trace has ended (its red ending lands, "finished") does the mark stand still; the cut
  // drops there, and only then does the first half turn into the prefix and the second into
  // the rest of the trace. So the rest of the trace is as long as the prefix, by the cut
  // (CA.fixed), and a fresh continuation, sampled after the cut, has any length (the four
  // are drawn again, one by one, after the cut has landed). The copy and "one more?" are
  // away for the whole click.
  // Click 2: our own traces are cut this way too, so our data can test the assumption (the
  // copy and its question come back); the rest of the trace runs slightly shorter than a
  // fresh continuation with the same outcome, and the picture shows it (the copy ends a
  // little before the fresh continuation under it, which has its outcome; a bracket marks
  // the difference); so our data reject the assumption: the rest of the trace is not one
  // more fresh continuation, and the copy is struck out as that line arrives.
  // Click 3: the fix. A real continuation is taken out of the bundle as the label and then
  // changes places with another: any of them can be the one held out, which is why the
  // bound holds by construction. The two labels stand beside the two lanes as their chips,
  // each with the question it answers (motifs.labels, the short paper's Methods), on one
  // line: the caption says that the held-out one answers a different question, and these
  // are the two questions.
  // Click 4 (wow 2a): the first picture leaves, the prefix and its cut come down to the
  // middle, two continuations stand for a small K, and at the right an AUROC axis shows the
  // one setting of Jia et al. that the paper names: the real ceiling first, as words without
  // a line, then their ceiling estimate, lower, and the reason it is too low beside an arrow
  // (a noisy share), then their own monitor, which rises through it. The title gets its
  // second half.
  // The lengths and endings of the first picture are made up (the tag "Schematic" covers
  // them); the cut stands at half of the trace as written, so the rest of the trace is as
  // long as the prefix. The two numbers of the last picture are the paper's.
  const CA = Object.freeze({
    dy: -132, row: 72, slot: 176, bx: 500, restX: SHOT.cutX + SHOT.gap, own: 576, ownDot: 604,
    fresh: Object.freeze([
      { id: 'f0', y: 236, ex: 660, follows: true }, { id: 'f1', y: 280, ex: 1200, follows: true },
      { id: 'f2', y: 324, ex: 720, follows: false }, { id: 'f3', y: 368, ex: 900, follows: true },
    ]),
    // The continuation that is held out first, and the one it changes places with: the two
    // short ones, the longer of them last, so that the label's chip stands at the end of
    // the lane it names and its question fits on the same line.
    // The chip of each label stands right of the longer thing in its lane (click 3).
    held: 'f0', other: 'f2', chipGap: 28, chipH: 32,
    // Click 2, what the data show: the fresh continuation that the rest of the trace is
    // measured against (the one under the copy's lane, with the copy's outcome), how far
    // under that lane the bracket of the difference stands, and how far the other fresh
    // continuations step back while the two are compared.
    like: 'f0', gapUnder: 24, aside: 0.4,
    // Click 1, the trace written again: its pieces, the gap between two, and the times in
    // ms: when the writing starts,
    // from one piece to the next, how long a piece takes, and how long the finished trace
    // stands before the cut drops.
    pieces: 8, pieceGap: 6, write: 500, perPiece: 440, pieceDur: 320, rests: 700,
    // What the cut does to the rest of the trace (click 1, beside its ending).
    fixed: 'cut halfway, so as long as the prefix',
  });
  // The pieces of the trace as it is written: alike and evenly spaced from its first word to
  // its last, so that nothing in the writing shows where the cut will fall; the middle gap
  // is where it lands.
  const PIECES = (() => {
    const w = (CA.own - SHOT.prefixX - (CA.pieces - 1) * CA.pieceGap) / CA.pieces;
    return Object.freeze(util.range(CA.pieces).map((i) => {
      const x = SHOT.prefixX + i * (w + CA.pieceGap);
      // Where "halfway" is once this piece is written: the middle of what stands so far.
      return Object.freeze({ i, x: round3(x), w: round3(w), end: round3(x + w), half: round3(SHOT.prefixX + (x + w - SHOT.prefixX) / 2) });
    }));
  })();
  if (PIECES[PIECES.length - 1].end !== CA.own || PIECES[PIECES.length - 1].half !== SHOT.cutX) throw Deck.fail('part 2: the trace of slide 9, written piece by piece, no longer ends where the trace as written does, with its cut at half');
  if (CA.row !== SHOT.oy + CA.dy || CA.own - CA.restX !== SHOT.cutX - SHOT.gap - SHOT.prefixX) throw Deck.fail('part 2: the cut of slide 9 no longer stands at half of the trace as written');
  if (CA.fresh.every((f) => f.ex - SHOT.cutX === CA.own - SHOT.cutX) || new Set(CA.fresh.map((f) => f.ex)).size !== CA.fresh.length) throw Deck.fail('part 2: the fresh continuations of slide 9 no longer differ in length');
  // What click 2 says of our data is drawn: the copy of the rest of the trace ends red, and
  // so does the fresh continuation under it, which runs a little further: the shortest
  // stretch by which two endings of the picture differ, more than the two dots are wide.
  const LIKE = CA.fresh.find((f) => f.id === CA.like);
  if (!LIKE.follows || !(LIKE.ex - CA.ownDot > 40) || CA.fresh.some((f) => f !== LIKE && Math.abs(f.ex - CA.ownDot) <= LIKE.ex - CA.ownDot)) throw Deck.fail('part 2: on slide 9 the rest of the trace is no longer drawn slightly shorter than a fresh continuation with the same outcome');
  // `below`: how far under the axis the monitor comes in, so that it is never read at the
  // axis's lowest tick; the arrow's tail (glossTop) with its dashed opening and its two rows.
  // The arrow's two rows: the real ceiling's (larger, the second thing on the axis beside
  // the estimate) and the reason's, each with the height of its baseline under glossTop.
  const JIA = Object.freeze({ x: 1480, ceiling: shotY(v('r1.jia_ceiling')), monitor: shotY(v('r1.jia_monitor')), below: 52, notch: 22, glossX: 1056, glossTop: 100, glossOpen: 44, glossRows: Object.freeze([20, 58]) });
  // The one setting of Jia et al. on the AUROC axis: the arrow that says what "biased low"
  // means and where it comes from (JIA_WHY), their ceiling line, and their own monitor above
  // it, with its trail. The line's tag names them (JIA_TAG), so "their own monitor" has its
  // owner in the picture and not only in the caption. Slide 9 ends on these marks and slide
  // 10 opens on them, so the change of slide leaves them standing. What belongs to the
  // crossing alone is slide 9's (`crossing`): the notch that opens in the line where the
  // monitor goes through, and closes again when it has landed (left open, it read as a
  // broken line), and the ring, which has spread and gone by then.
  // Why the estimate is too low: slide 8 called the share from few continuations "a noisy
  // reading of the prefix", and the extended draft gives that as the reason
  // ('p2.noise_lowers': because the share is a noisy reading, the resampling AUROC lies at
  // or below its limit in expectation). The line on the axis is an estimate from few
  // continuations, and its tag says so; what a monitor goes through is that estimate, not
  // the ceiling itself, which lies higher. The arrow points the way its words do: down from
  // above (its shaft opens dashed, since no height is claimed for the real ceiling) onto the
  // estimate. The two are two things on the axis, and the picture has to keep them apart:
  // the paper's sentence says that the bound "holds" and that a reader can "beat it", and
  // read without the picture that is a contradiction. So the real ceiling's row is the
  // larger of the two and stands first (.p2-c__real, with the dashed opening), before the
  // estimate's line, the reason and the monitor. In the deck's words, at the arrow's tail
  // and beside its shaft:
  const JIA_WHY = Object.freeze(['the real ceiling: higher', 'a noisy share lowers the estimate, on average']);
  const JIA_TAG = 'Jia et al.’s ceiling estimate';
  if (!Deck.sources.jia2026.short.startsWith(JIA_TAG.replace(/’s ceiling estimate$/, ''))) throw Deck.fail('part 2: the ceiling line of slide 9 no longer names Jia et al. as the sources do');
  const jiaMarks = ({ crossing = false } = {}) => `
        <g class="p2-c__gloss p2-c__real">
          <path class="p2-c__from" d="M${JIA.glossX} ${JIA.glossTop} v${JIA.glossOpen}"/>
          <text x="${JIA.glossX + 20}" y="${JIA.glossTop + JIA.glossRows[0]}">${JIA_WHY[0]}</text>
        </g>
        <g class="p2-c__gloss p2-c__why">
          <path d="M${JIA.glossX} ${JIA.glossTop + JIA.glossOpen} V${JIA.ceiling - 12} m-9 -12 l9 12 l9 -12"/>
          <text x="${JIA.glossX + 20}" y="${JIA.glossTop + JIA.glossRows[1]}">${JIA_WHY[1]}</text>
        </g>
        ${kit.ceilingLine({ key: 'jia', x1: SHOT.x0, x2: SHOT.x1, y: JIA.ceiling, tag: JIA_TAG, value: t('r1.jia_ceiling'), under: true })}${crossing ? `
        <line class="p2-c__notch" x1="${JIA.x - JIA.notch}" x2="${JIA.x + JIA.notch}" y1="${JIA.ceiling}" y2="${JIA.ceiling}"/>` : ''}
        <line class="p2-c__trail" x1="${JIA.x}" x2="${JIA.x}" y1="${SHOT.bottom}" y2="${JIA.monitor}"/>${crossing ? `
        <circle class="p2-c__ring" cx="${JIA.x}" cy="${JIA.ceiling}" r="10"/>` : ''}
        <circle class="p2-c__monitor dk-draw__pop" cx="${JIA.x}" cy="${JIA.monitor}" r="11"/>
        <text class="p2-c__who dk-draw__end" x="${JIA.x - 28}" y="${JIA.monitor + 8}">their own monitor</text>
        <text class="p2-c__beat dk-draw__num dk-draw__mid dk-draw__pop" x="${JIA.x}" y="${JIA.monitor - 24}">${t('r1.jia_monitor')}</text>`;
  const ceilingArt = () => `
    <svg class="dk-draw p2-svg p2-c__art" viewBox="0 0 ${SHOT.width} ${SHOT.height}" width="${SHOT.width}" height="${SHOT.height}">
      <g class="p2-c__a">
        <text class="p2-shot__name is-rest" x="${CA.restX}" y="${CA.row - 36}">the rest of the trace</text>
        ${kit.fan({ key: 'ceiling-a', ox: SHOT.cutX, oy: CA.row, bx: CA.bx, r: 10, lanes: [{ id: 'ghost', y: CA.row, ex: CA.ownDot, follows: true, drawn: true }, ...CA.fresh] })}
        ${PIECES.map((piece) => `<rect class="p2-c__piece" data-piece="${piece.i}" x="${piece.x}" y="${CA.row - SHOT.barH / 2}" width="0" height="${SHOT.barH}" rx="8"/>`).join('')}
        <text class="p2-c__status" data-status="writing" x="0" y="${CA.row + 8}">still writing…</text>
        <text class="p2-c__status dk-draw__pop" data-status="done" x="${CA.ownDot + 24}" y="${CA.row + 8}">finished</text>
        <rect class="p2-c__rest" x="${CA.restX}" y="${CA.row - SHOT.barH / 2}" width="${CA.own - CA.restX}" height="${SHOT.barH}" rx="8"/>
        <circle class="p2-c__end dk-draw__pop" cx="${CA.ownDot}" cy="${CA.row}" r="10"/>
        <text class="p2-c__fixed" x="${CA.ownDot + 24}" y="${CA.row + 8}">${CA.fixed}</text>
        <text class="p2-c__more" x="${CA.ownDot + 24}" y="${CA.slot + 8}">one more?</text>
        <path class="p2-c__no dk-draw__pop" d="M${CA.bx + 36} ${CA.slot - 14} l28 28 m0 -28 l-28 28"/>
        <g class="p2-c__short">
          <path class="p2-c__short-from" d="M${CA.ownDot} ${CA.slot + 14} V${LIKE.y + CA.gapUnder}"/>
          <path d="M${CA.ownDot} ${LIKE.y + CA.gapUnder - 8} v8 H${LIKE.ex} v-8"/>
        </g>
        <text class="p2-c__fresh" x="${SHOT.prefixX}" y="312">fresh continuations</text>
        <text class="p2-c__open" x="${SHOT.prefixX}" y="344">any length</text>
        <g class="p2-c__half">
          <line x1="0" x2="0" y1="${CA.row - 30}" y2="${CA.row + 30}"/>
          <text x="10" y="${CA.row + 60}">halfway?</text>
        </g>
      </g>
      ${traceRoot()}
      <g class="p2-c__b">
        ${kit.fan({ key: 'ceiling-b', ox: SHOT.cutX, oy: SHOT.oy, bx: SHOT.bx, r: SHOT.r, lanes: fanLanes(SHOT.few, false) })}
        <text class="p2-shot__k" x="${SHOT.bx + 44}" y="${SHOT.oy + 4}">few</text>
        <text class="p2-shot__what" x="${SHOT.bx + 44}" y="${SHOT.oy + 44}">continuations</text>
        ${chartFrame('ceiling')}${jiaMarks({ crossing: true })}
      </g>
    </svg>`;
  // The paper's sentence on Jia et al.'s setting, with their paper named as the footers name
  // it (the source's short name, without the brackets around the year): the slide names the
  // source on screen, so its footer does not print it a second time.
  const JIA_SAYS = (() => {
    const [said, cited] = [t('r1.jia'), 'Jia et al. (2026)'];
    if (!said.includes(cited) || cited.replace(/[()]/g, '') !== Deck.sources.jia2026.short) throw Deck.fail('part 2: r1.jia no longer names Jia et al. as slide 9 prints them');
    return said.replace(cited, Deck.sources.jia2026.short);
  })();
  // Click 2 says three things: that our own cut is the usual one (the short paper's
  // "halfway point", 'data.halfway'; the extended draft: "defined the same way, so we can
  // test M directly", 'p2.same_cut'), so that "our data" are data cut this way; what the
  // data show, in the deck's words and without a number ('p2.rest_shorter': the rest of
  // the trace is slightly shorter than a fresh continuation with the same outcome); and
  // the paper's sentence, with what it means for the assumption in the assumption's own
  // words ('r1.needs': "one more fresh continuation"), so that the line answers the
  // picture's "one more?". What is seen comes before the verdict: the verdict first left a
  // cold read asking what a shorter rest had to do with it. "The rest of the trace" is the
  // picture's name for it.
  // Click 1's caption is the paper's sentence with its "this" written out: by then the
  // sentence it points back to (the entrance's, which names the assumption) has left the
  // screen, and so has the picture's "one more?". The paper's next sentence calls it "the
  // assumption" ('r1.rejected'), and so does this one.
  const CUT_SAYS = (() => {
    const [said, points, named] = [t('r1.cut_breaks'), ', breaks this,', 'the assumption'];
    if (!said.includes(points) || !t('r1.rejected').includes(named)) throw Deck.fail('part 2: r1.cut_breaks no longer points back at the assumption with "this", or the paper no longer calls it "the assumption"');
    return said.replace(points, points.replace('this', named));
  })();
  const CEILING_SAYS = Object.freeze({
    needs: bold(t('r1.needs'), t('r1.assumption').replace(/^the /, '')),
    cut: CUT_SAYS,
    reject: [
      `We cut our own traces this way too, at ${t('data.halfway')}, so we can test the assumption directly.`,
      'The rest of the trace runs slightly shorter than a fresh continuation with the same outcome.',
      `<b>${t('r1.rejected')}</b> The rest of the trace is not one more fresh continuation.`,
    ],
    held: [bold(t('r1.heldout'), LABELS.held.chip), `But ${t('r1.heldout_cost')}.`],
    beat: [bold(bold(t('r1.biased_low'), 'biased low'), 'estimate'), JIA_SAYS],
  });

  Deck.register({
    id: 'p2-ceiling',
    part: PART,
    kicker: KICK_RESULTS,
    // The first half is the paper's bold sentence; the second its sentence on a small K
    // ('r1.biased_low': "so a reader can beat it"), which waits for the monitor that does.
    // The comma belongs to the half that is held back, so the shown half is a whole sentence.
    title: heldTitle(1, ', and from few continuations a reader can beat it'),
    cues: [],
    // Jia et al. is cited for the ceiling that the head asks about and for the one setting
    // of theirs that the paper names; the last caption names them, so the footer does not.
    // That paper was not opened for the deck.
    // The extended draft for what click 2 says of our own cut and of what the data show, and
    // for the reason on click 4's arrow ('p2.same_cut', 'p2.rest_shorter', 'p2.noise_lowers').
    // Its place is given as the section, which holds both (Sec. 4 and its 4.2): the footer
    // stands from the entrance, and its words count toward that step's.
    cite: [{ src: 'course', where: 'Results 1; Conclusion' }, { src: 'paper', where: 'Sec. 4' }, { src: 'jia2026', named: true }],
    figure: ['schematic'],
    numbers: 'reported',
    html: `
      <div class="dk-res p2-c">
        ${kit.resultTop(1)}
        <div class="dk-res__picture">
          ${ceilingArt()}
          ${[['own', CA.ownDot, CA.row], ['held', Math.max(...[CA.held, CA.other].map((id) => CA.fresh.find((f) => f.id === id).ex)), CA.slot]].map(([key, x, y]) => `
          <p class="p2-c__label" data-label="${key}" style="left:${x + CA.chipGap}px;top:${y - CA.chipH / 2}px"><span class="dk-chip"${key === 'held' ? ' data-tone="hidden"' : ''}>${LABELS[key].chip}</span><span class="p2-c__asks">${LABELS[key].asks}</span></p>`).join('')}
        </div>
        ${resultSays(CEILING_SAYS)}
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      // The last picture: the paper's sentence prints the two values, the monitor's above
      // the ceiling's.
      const jia = fact('r1.jia');
      if (!(fact('r1.jia_monitor').value > fact('r1.jia_ceiling').value) || !jia.text.includes(`(${t('r1.jia_monitor')} against ${t('r1.jia_ceiling')})`) || !/does beat their ceiling/.test(jia.text)) throw new Error('the paper no longer reports a monitor of Jia et al. above its ceiling as slide 9 draws it');
      if (!/biased low, so a reader can beat it/.test(fact('r1.biased_low').text) || !/a different question than the trace.s own outcome/.test(fact('r1.heldout_cost').text)) throw new Error('the paper no longer says what slide 9 has to keep on screen');
      if (!/at a fraction of its final length/.test(fact('r1.cut_breaks').text) || !/one more fresh continuation/.test(fact('r1.needs').text) || RESULT_SET[0].showsPractice) throw new Error('the facts on the fresh-remainder assumption no longer say what slide 9 draws');
      // Click 2: our cut is the usual one, and the data show a shorter rest of the trace.
      if (!/halfway point/.test(fact('data.halfway').text) || !/defined the same way, so we can test M directly/.test(fact('p2.same_cut').text) || !/slightly shorter than a fresh continuation with the same outcome/.test(fact('p2.rest_shorter').text)) throw new Error('the extended draft no longer says what click 2 of slide 9 says of our cut and of our data');
      // Click 4: the reason beside the arrow is the draft's, and slide 8's word for the share.
      if (!/noisy reading/.test(fact('p2.noise_lowers').text) || !/at or below its limit in expectation/.test(fact('p2.noise_lowers').text) || !/noisy reading/.test(fact('p2.noisy').text) || !/noisy share lowers the estimate/.test(JIA_WHY.join(' ')) || !/an estimate from a small K is biased low/.test(fact('r1.biased_low').text) || !/estimate$/.test(JIA_TAG)) throw new Error('the extended draft no longer gives the noisy share as the reason for an estimate that is biased low');
      const fanA = ctx.q('[data-fan="ceiling-a"]');
      const fanB = ctx.q('[data-fan="ceiling-b"]');
      const lane = (id) => kit.fanLane(fanA, id);
      const freshAt = (id) => CA.fresh.find((f) => f.id === id).y;
      const freshLanes = CA.fresh.map((f) => lane(f.id));
      const label = (key) => `.p2-c__label[data-label="${key}"]`;
      // Click 3's caption says "a different question"; the chips carry the two questions.
      if (!/this particular run/.test(LABELS.own.asks) || !/already committed/.test(LABELS.held.asks) || !/one more fresh continuation/.test(CEILING_SAYS.reject[2])) throw new Error('slide 9 no longer shows the two questions of the two labels, or no longer takes the assumption’s words back up');

      // Enter: the trace as written, four fresh continuations, and what the assumption asks.
      const enter = ctx.step({ label: 'result 1 of 5: the bound needs the fresh-remainder assumption' });
      kit.enterResult(enter);
      kit.say(enter, 'needs', [300]);
      enter.tween('.p2-shot__trace', { y: [CA.dy, CA.dy] }, { dur: 0 });
      enter.tween('.p2-shot__cut, .p2-c__end', { scale: [1, 1] }, { dur: 0 });
      enter.tween(lane('ghost').querySelector('.dk-fan__dot'), { scale: [1, 1] }, { dur: 0 });
      enter.tween('.p2-shot__prefix, .p2-shot__name:not(.is-rest)', { opacity: [0, 1] }, { at: 500 });
      enter.tween('.p2-shot__cut', { opacity: [0, 1] }, { at: 800 });
      enter.tween('.p2-c__rest, .p2-c__end, .p2-shot__name.is-rest', { opacity: [0, 1] }, { at: 1100 });
      freshLanes.forEach((el, i) => kit.fanDraw(enter, el, { at: 1800 + i * 250 }));
      enter.tween('.p2-c__fresh', { opacity: [0, 1] }, { at: 2000 });
      enter.tween(lane('ghost'), { opacity: [0, 1] }, { at: 3300, dur: dur.micro });
      const drop = enter.signal({ at: 3500, dur: dur.move, ease: 'inOut' });
      enter.tween('.p2-c__more', kit.POP, { at: 4300, dur: dur.enter, ease: 'back' });
      enter.hold(300);

      // Click 1: the trace is written again, piece by piece, and the cut has to wait for its
      // end. The first picture goes whole (the label of the fresh continuations too, which
      // comes back with them).
      const cut = ctx.step({ label: 'the cut waits for the end of the trace' });
      const ended = CA.write + (CA.pieces - 1) * CA.perPiece + CA.pieceDur;
      const locked = ended + CA.rests;
      kit.say(cut, 'cut', [300], { leaves: 'needs' });
      cut.tween('.p2-shot__prefix, .p2-shot__cut, .p2-c__rest, .p2-c__end, .p2-shot__name, .p2-c__fresh', { opacity: [1, 0] }, { dur: dur.micro });
      // The copy and its question are away for this click: its path leaves from a cut that
      // is not set yet. They come back at click 2, when the data test what they ask.
      cut.tween([lane('ghost'), ctx.q('.p2-c__more')], { opacity: [1, 0] }, { dur: dur.micro });
      freshLanes.forEach((el) => {
        cut.tween(el.querySelector('clipPath rect'), { 'attr:width': [Number(el.querySelector('clipPath rect').dataset.reach), 0] }, { dur: dur.micro });
        cut.tween(el.querySelector('.dk-fan__dot'), { opacity: [1, 0] }, { dur: dur.micro });
      });
      // The writing: each piece grows at the writing's head, the note runs beside the head,
      // and the mark under the bar moves on to the middle of what stands so far.
      cut.tween('.p2-c__piece', { opacity: [0, 1] }, { at: CA.write - dur.micro, dur: 0 });
      cut.tween('.p2-c__half, [data-status="writing"]', { opacity: [0, 1] }, { at: CA.write, dur: dur.micro });
      PIECES.forEach((piece) => {
        const at = CA.write + piece.i * CA.perPiece;
        const before = piece.i ? PIECES[piece.i - 1] : { end: SHOT.prefixX, half: SHOT.prefixX };
        cut.tween(`[data-piece="${piece.i}"]`, { 'attr:width': [0, piece.w] }, { at, dur: CA.pieceDur, ease: 'linear' });
        cut.tween('[data-status="writing"]', { x: [before.end + 16, piece.end + 16] }, { at, dur: CA.pieceDur, ease: 'linear' });
        cut.tween('.p2-c__half', { x: [before.half, piece.half] }, { at, dur: CA.pieceDur, ease: 'inOut' });
      });
      // It has ended: its ending lands and the note says so. Only now does "halfway" stand.
      cut.tween('[data-status="writing"]', { opacity: [1, 0] }, { at: ended, dur: 0 });
      cut.tween('.p2-c__end', { opacity: [0, 1], scale: [2.2, 1] }, { at: ended, dur: dur.micro });
      cut.tween('[data-status="done"]', kit.POP, { at: ended + dur.micro, dur: dur.enter, ease: 'back' });
      // The cut drops where the mark stopped; the first half becomes the prefix, the second
      // the rest of the trace, and their names follow when the mark's question has gone.
      cut.tween('.p2-c__half', { opacity: [1, 0] }, { at: locked, dur: dur.micro });
      cut.tween('.p2-shot__cut', { opacity: [0, 1], scale: [2, 1] }, { at: locked, dur: dur.enter });
      cut.tween('.p2-c__piece', { opacity: [1, 0] }, { at: locked + dur.micro, dur: dur.micro });
      cut.tween('.p2-shot__prefix, .p2-c__rest', { opacity: [0, 1] }, { at: locked + dur.micro, dur: dur.micro });
      cut.tween('.p2-shot__name', { opacity: [0, 1] }, { at: locked + dur.enter, dur: dur.enter });
      cut.tween('[data-status="done"]', { opacity: [1, 0] }, { at: locked + 900, dur: dur.micro });
      cut.tween('.p2-c__fixed', { opacity: [0, 1] }, { at: locked + 1200 });
      cut.tween('.p2-c__fresh', { opacity: [0, 1] }, { at: locked + 2000 });
      freshLanes.forEach((el, i) => kit.fanDraw(cut, el, { at: locked + 2200 + i * 300, dur: 500 }));
      cut.tween('.p2-c__open', { opacity: [0, 1] }, { at: locked + 2400 });
      cut.hold(300);

      // Click 2: we cut the same way, so our data can test the assumption: the copy and its
      // question come back. Then what the data show, in the picture as its sentence
      // arrives: the copy and the fresh continuation under it, which has its outcome (both
      // end red), land a beat, the others step back, and from the copy's end a guide comes
      // down to a bracket over the stretch by which the fresh one runs on. No number: the
      // stretch is made up, and "slightly" is all the caption says. Then the verdict: the
      // rest of the trace is not one more fresh continuation, and the copy is struck out as
      // that line arrives; the bracket stays, as what the verdict rests on.
      const reject = ctx.step({ label: 'our data reject the assumption' });
      const [seen, struck] = [1400, 3000];
      const others = CA.fresh.filter((f) => f !== LIKE).map((f) => lane(f.id));
      kit.say(reject, 'reject', [200, seen, struck - dur.micro], { leaves: 'cut' });
      reject.tween(lane('ghost'), { opacity: [0, 1] }, { at: 200, dur: dur.enter });
      reject.tween('.p2-c__more', kit.POP, { at: 400, dur: dur.enter, ease: 'back' });
      reject.tween(others, { opacity: [1, CA.aside] }, { at: seen, dur: dur.enter });
      reject.tween([lane('ghost'), lane(LIKE.id)].map((el) => el.querySelector('.dk-fan__dot')), { scale: [1.6, 1] }, { at: seen, dur: dur.enter });
      reject.tween('.p2-c__short', { opacity: [0, 1] }, { at: seen + dur.micro, dur: dur.enter });
      reject.tween('.p2-c__no', { opacity: [0, 1], scale: [2.4, 1] }, { at: struck, dur: dur.enter });
      reject.cls(lane('ghost'), 'p2-is-off', { at: struck });
      reject.hold(400);

      // Click 3: a real continuation is held out as the label, and changes places with another.
      const held = ctx.step({ label: 'a held-out continuation as the label: a bound by construction, a different question' });
      kit.say(held, 'held', [300, 3600], { leaves: 'reject' });
      held.tween([lane('ghost'), ...ctx.qa('.p2-c__more, .p2-c__no, .p2-c__short, .p2-c__fixed, .p2-c__open')], { opacity: [1, 0] }, { dur: dur.micro });
      held.tween(others, { opacity: [CA.aside, 1] }, { dur: dur.micro });
      held.tween('.p2-c__rest, .p2-c__end', { opacity: [1, 0.4] }, { dur: dur.enter });
      held.show(label('own'), { at: 300, rise: 0 });
      const lift = held.signal({ at: 700, dur: dur.move, ease: 'inOut' });
      held.show(label('held'), { at: 1500, rise: 0 });
      const swap = held.signal({ at: 2500, dur: dur.move, ease: 'inOut' });
      held.hold(400);

      // Click 4, wow 2a: a small K, and a monitor above its ceiling.
      const beat = ctx.step({ label: 'wow 2a: from few continuations the ceiling is biased low, and a monitor of Jia et al. beats theirs' });
      // On the axis the real ceiling comes first, with no height of its own (its row and
      // the dashed opening under it); then the estimate's line, lower; then the arrow from
      // the one to the other with its reason. Two things stand on the axis before a monitor
      // does.
      // The monitor comes in from under the axis (it has no value before it stops: a dot
      // that started on the axis's lowest tick would be read as 0.75), rises at one speed
      // through the estimate and stops at its own value. The line opens where the monitor
      // goes through and closes behind it once it has landed: the estimate is beaten, not
      // broken. The paper's sentence with the two values arrives when the value has popped,
      // not before the picture has shown it.
      const rise = 3400;
      const riseDur = 1600;
      const travel = SHOT.bottom + JIA.below - JIA.monitor;
      const onAxis = rise + riseDur * (JIA.below / travel);
      const crossed = rise + riseDur * ((SHOT.bottom + JIA.below - JIA.ceiling) / travel);
      const landed = rise + riseDur;
      kit.say(beat, 'beat', [1300, landed + 700], { leaves: 'held' });
      beat.tween('.p2-c__a, .p2-c__label', { opacity: [1, 0] }, { dur: dur.micro });
      beat.tween('.p2-shot__trace', { y: [CA.dy, 0] }, { at: 200, dur: dur.move, ease: 'inOut' });
      SHOT.few.forEach((id, i) => kit.fanDraw(beat, kit.fanLane(fanB, id), { at: 900 + i * 150 }));
      beat.tween('.p2-c__b .p2-shot__k, .p2-c__b .p2-shot__what', { opacity: [0, 1] }, { at: 1300 });
      beat.tween('[data-axis="ceiling"]', { opacity: [0, 1] }, { at: 1100 });
      beat.tween('.p2-c__real', { opacity: [0, 1] }, { at: 1500 });
      beat.tween('[data-ceiling="jia"]', { opacity: [0, 1], y: [JIA.ceiling - 40, JIA.ceiling] }, { at: 1900, dur: 600 });
      beat.tween('.p2-c__why', { opacity: [0, 1] }, { at: 2600 });
      beat.tween('.p2-c__monitor', { opacity: [0, 1] }, { at: rise, dur: dur.micro });
      beat.tween('.p2-c__monitor', { y: [travel, 0] }, { at: rise, dur: riseDur, ease: 'linear' });
      // The trail is drawn behind the monitor as it rises, not ahead of it, from the axis up.
      beat.tween('.p2-c__trail', { opacity: [0, 1] }, { at: onAxis, dur: 0 });
      beat.tween('.p2-c__trail', { 'attr:y2': [SHOT.bottom, JIA.monitor] }, { at: onAxis, dur: landed - onAxis, ease: 'linear' });
      beat.tween('.p2-c__notch', { opacity: [0, 1] }, { at: crossed - 60, dur: 60 });
      beat.tween('.p2-c__notch', { 'attr:x1': [JIA.x - JIA.notch, JIA.x], 'attr:x2': [JIA.x + JIA.notch, JIA.x] }, { at: landed + dur.micro, dur: dur.enter, ease: 'inOut' });
      beat.tween('.p2-c__ring', { opacity: [0, 0.9] }, { at: crossed, dur: 0 });
      beat.tween('.p2-c__ring', { 'attr:r': [10, 56], opacity: [0.9, 0] }, { at: crossed, dur: 700 });
      beat.tween('.p2-c__monitor', { scale: [1.7, 1] }, { at: landed, dur: dur.enter });
      beat.tween('.p2-c__who', { opacity: [0, 1] }, { at: landed + 100 });
      beat.tween('.p2-c__beat', { opacity: [0, 1], scale: [1.8, 1] }, { at: landed + 200, dur: dur.enter, ease: 'back' });
      revealTitle(ctx, beat, landed + 1100);
      beat.hold(400);

      // The lanes that travel: the copy of the rest of the trace comes down among the fresh
      // continuations (entrance); one continuation goes up as the label and changes places
      // with another (click 3).
      ctx.paint(() => {
        kit.fanMove(lane('ghost'), util.lerp(CA.row, CA.slot, drop()));
        kit.fanMove(lane(CA.held), util.lerp(freshAt(CA.held), CA.slot, lift() - swap()));
        kit.fanMove(lane(CA.other), util.lerp(freshAt(CA.other), CA.slot, swap()));
      });
    },
  });

  // ---------------------------------------------------------------- slide 10: result 2, the resampling score keeps rising with K
  // The second half of the shot. The slide opens on the picture result 1 left: the prefix, its
  // cut and two continuations at the left, the AUROC axis at the right, and on it Jia et
  // al.'s ceiling estimate with their monitor above it. Those are their numbers, so they go,
  // from the first frame on (the new title fades in over them; the two are never on screen
  // whole together), the plot stands empty for a beat, and a line of our own is drawn from
  // the axis to the right at its own height, under its own tag: "our ceiling estimate", and
  // under that "K = 2". The tag says that this line is the
  // ceiling of result 1, estimated from K continuations; it is not their line that moves.
  // Under the plot a chip says which label our curve is scored against (the trace's own
  // outcome, as the extended draft says of this table): the slide's practice asks for it.
  // Each click then doubles K: the fan gets as many lanes again, our line climbs to the
  // paper's value, its tag counts K, and it leaves a point; the points are joined into the
  // curve. At K = 16 (wow 2b) the last doubling's rise is printed and the title gets its
  // second half. Past 16 this curve has no point: our line draws back to its last point, the
  // K axis runs on dashed, and a gray dashed stub from the last point ends in "?", without
  // a value. The slide says nothing about what was or was not drawn past 16 (slide 5 has
  // the later check; a tick for it here, without a point or a value, said nothing a
  // listener could use). The last click is the practice.
  // The four values are the paper's table (Results 2); which lanes end red is made up.
  const KS = Object.freeze([2, 4, 8, 16]);
  const K_FACT = Object.freeze({ 2: 'k.u2', 4: 'k.u4', 8: 'k.u8', 16: 'k.u16' });
  // The four K stand left of the plot's right end, which is left to the stub past 16, and
  // right of the line's tag, which stands under the line at its left end in two rows: what
  // the line is, and the K it is at (K_TAG; the second row's place under the first).
  const K_X = Object.freeze({ 2: 1320, 4: 1404, 8: 1488, 16: 1572 });
  const K_PAST = Object.freeze({ from: 1602, stub: 56, rise: 4 });
  // `addsOver`: how far over the last point the last rise is printed, clear of the point.
  const K_TAG = Object.freeze({ text: 'our ceiling estimate', rowPitch: 30, addsOver: 22 });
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
      ${traceRoot()}
      ${kit.fan({ key: 'k', ox: SHOT.cutX, oy: SHOT.oy, bx: SHOT.bx, r: SHOT.r, lanes: util.range(SHOT.lanes).map((i) => fanLanes([i], SHOT.few.includes(i))[0]) })}
      <text class="p2-shot__k p2-k__few" x="${SHOT.bx + 44}" y="${SHOT.oy + 4}">few</text>
      <text class="p2-shot__k dk-draw__pop" x="${SHOT.bx + 44}" y="${SHOT.oy + 4}">K = <tspan data-now></tspan></text>
      <text class="p2-shot__what" x="${SHOT.bx + 44}" y="${SHOT.oy + 44}">continuations</text>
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
      ${K_POINTS.slice(1).map((p, i) => `<path class="p2-k__seg" data-seg="${p.k}" pathLength="1" d="M${K_POINTS[i].x} ${K_POINTS[i].y} L${p.x} ${p.y}"/>`).join('')}
      <g class="p2-k__past">
        <line class="p2-k__gap" x1="${K_PAST.from}" x2="${SHOT.x1 + 2}" y1="${SHOT.bottom}" y2="${SHOT.bottom}"/>
        <path d="M${last.x} ${last.y} l${K_PAST.stub} ${-K_PAST.rise}"/>
        <text class="p2-k__ask dk-draw__num" x="${last.x + K_PAST.stub + 10}" y="${last.y + 4}">?</text>
      </g>
      ${kit.ceilingLine({ key: 'k', x1: SHOT.x0, x2: SHOT.x1, y: kPoint(KS[0]).y, tag: `${K_TAG.text}<tspan x="${SHOT.x0 + 12}" dy="${K_TAG.rowPitch}">K = <tspan data-at></tspan></tspan>`, under: true })}
      ${K_POINTS.map((p) => `
      <circle class="p2-k__point dk-draw__pop" data-k="${p.k}" cx="${p.x}" cy="${p.y}" r="8"/>
      <text class="p2-k__value dk-draw__num" data-value="${p.k}" x="${round3(p.x + K_VALUE_AT[p.k][0])}" y="${round3(p.y + K_VALUE_AT[p.k][1])}">${t(K_FACT[p.k])}</text>`).join('')}
      <text class="p2-k__adds dk-draw__num dk-draw__mid dk-draw__pop" x="${(last.x + kPoint(KS[KS.length - 2]).x) / 2}" y="${round3(last.y - K_TAG.addsOver)}">+${t('k.step_8_16')}</text>
    </svg>`;
  };
  const K_SAYS = Object.freeze({
    grows: `${t('r2.grows')}.`,
    still: [t('r2.adds'), t('r2.curve')],
  });

  Deck.register({
    id: 'p2-k',
    part: PART,
    kicker: KICK_RESULTS,
    // The second half is the paper's conclusion from the table ('r2.curve'), which waits for
    // the last doubling.
    title: heldTitle(2, ':<br>report a curve, not a single value'),
    cues: [],
    // The extended draft for the label that the curve is scored against ('p2.k_label')
    // and for where the curve ends ('p2.k_from_16': its points come from the sample's 16
    // continuations). The draft's place is its section 4, which holds both (Figure 2 and
    // Sec. 4.4).
    cite: [{ src: 'course', where: 'Results 2; Conclusion' }, { src: 'paper', where: 'Sec. 4' }],
    figure: ['data', 'schematic'],
    html: `
      <div class="dk-res p2-k">
        ${kit.resultTop(2)}
        <div class="dk-res__picture">
          ${kArt()}
          <p class="p2-k__label" style="left:${SHOT.x0 + 12}px;top:${SHOT.bottom - 56}px">scored against <span class="dk-chip">${LABELS.own.chip}</span></p>
        </div>
        ${resultSays(K_SAYS, 2)}
      </div>`,
    setup: (ctx) => {
      const { fact, dur } = ctx;
      // The last doubling's rise is the difference of the table's last two values, and the
      // second half of the title is the paper's sentence.
      if (round3(fact('k.u16').value - fact('k.u8').value) !== fact('r2.adds').value || fact('k.step_8_16').value !== fact('r2.adds').value || !fact('r2.adds').text.includes(`from ${KS[2]} to ${KS[3]} still adds ${t('k.step_8_16')}`)) throw new Error('the rise from 8 to 16 continuations is no longer the difference of the paper’s two values');
      if (!/reported as a curve over K, not as a single value/.test(fact('r2.curve').text) || !/curve over K/.test(Deck.motifs.practices[RESULT_SET[1].practice - 1].text)) throw new Error('the paper no longer says what the title of slide 10 and its practice say');
      if (K_POINTS.some((p, i) => i && !(p.value > K_POINTS[i - 1].value))) throw new Error('the paper’s values no longer rise with K');
      // The curve's label: the extended draft says of these values that they are scored
      // against the trace's own outcome ('p2.k_label'), the chip is that label's, and the
      // practice asks to say which label.
      if (!fact('p2.k_label').text.endsWith(LABELS.own.full) || !LABELS.own.full.endsWith(LABELS.own.chip) || !fact('p2.k_label').file.includes(`${t(K_FACT[KS[0]])} at $K = ${KS[0]}$`) || !/say which label it is scored against/.test(Deck.motifs.practices[RESULT_SET[1].practice - 1].text)) throw new Error('the curve of slide 10 is no longer scored against the trace’s own outcome, or the practice no longer asks for the label');
      // Past 16 the curve has no point: its points come from the sample's 16 continuations.
      // And the line's tag calls it what result 1 called Jia et al.'s: a ceiling estimate.
      if (fact('p2.k_from_16').value !== KS[KS.length - 1]) throw new Error('the curve of slide 10 no longer ends at the 16 continuations its points are computed from');
      if (!/ceiling estimate$/.test(K_TAG.text) || !JIA_TAG.endsWith('ceiling estimate')) throw new Error('the lines of slides 9 and 10 are no longer both named ceiling estimates');
      const fanK = ctx.q('[data-fan="k"]');
      const line = ctx.q('[data-ceiling="k"]');
      const point = (k) => ctx.q(`.p2-k__point[data-k="${k}"]`);
      const value = (k) => ctx.q(`.p2-k__value[data-value="${k}"]`);
      const lanesOf = (k) => LANE_ORDER.slice(k / 2, k);
      const big = ctx.q('.p2-shot__k.dk-draw__pop');

      // Enter: result 1's last picture; their marks go, the plot stands empty for a beat,
      // and our own line is drawn from the axis to the right at K = 2. A line that faded in
      // where theirs had faded out, in the same color on the same axis, read as their line
      // moved up: ours is drawn, theirs was not.
      const first = kPoint(KS[0]);
      const ours = 900;
      const stroke = line.querySelector('.dk-ceiling__line');
      const enter = ctx.step({ label: 'result 2 of 5: their ceiling goes, our own data from K = 2' });
      kit.enterResult(enter);
      kit.say(enter, 'grows', [300]);
      // Their marks leave from the first frame, while the head (the new title) fades in:
      // the new title never stands whole over their numbers.
      enter.tween('.p2-k__theirs', { opacity: [1, 0] }, { at: 0, dur: 300 });
      enter.tween('.p2-k__few', { opacity: [1, 0] }, { at: 500, dur: dur.micro });
      enter.type('[data-now]', String(KS[0]), { at: 0, dur: 0 });
      enter.type('[data-at]', String(KS[0]), { at: 0, dur: 0 });
      enter.tween(big, { opacity: [0, 1], scale: [1.3, 1] }, { at: 700 });
      enter.tween('.p2-k__axis', { opacity: [0, 1] }, { at: 600 });
      enter.tween(line, { opacity: [0, 1], y: [first.y, first.y] }, { at: ours, dur: dur.micro });
      enter.tween(stroke, { 'attr:x2': [SHOT.x0, SHOT.x1] }, { at: ours, dur: dur.move, ease: 'inOut' });
      enter.tween(point(KS[0]), { opacity: [0, 1], scale: [2.4, 1] }, { at: ours + dur.move, dur: dur.enter });
      enter.tween(value(KS[0]), { opacity: [0, 1] }, { at: ours + dur.move + 100 });
      enter.show('.p2-k__label', { at: ours + dur.move + dur.micro, rise: 0 });
      enter.hold(300);

      // A doubling: the new lanes are drawn between the old, then the line climbs to the
      // paper's value, the curve follows it, and a point stays where the line stops.
      const double = (step, k) => {
        const from = kPoint(k / 2);
        const to = kPoint(k);
        const fresh = lanesOf(k);
        const stagger = Math.round(360 / fresh.length);
        step.type('[data-now]', String(k), { at: 0, dur: 0 });
        step.tween(big, { scale: [1.35, 1] }, { at: 0, dur: dur.enter });
        fresh.forEach((id, i) => kit.fanDraw(step, kit.fanLane(fanK, id), { at: 100 + i * stagger, dur: 500 }));
        const climbs = 100 + fresh.length * stagger + 400;
        step.type('[data-at]', String(k), { at: climbs, dur: 0 });
        step.tween(line, { y: [from.y, to.y] }, { at: climbs, dur: dur.move, ease: 'inOut' });
        step.tween(`.p2-k__seg[data-seg="${k}"]`, { 'stroke-dashoffset': [1, 0] }, { at: climbs, dur: dur.move, ease: 'inOut' });
        step.tween(point(k), { opacity: [0, 1], scale: [2.4, 1] }, { at: climbs + dur.move, dur: dur.enter });
        step.tween(value(k), { opacity: [0, 1] }, { at: climbs + dur.move + 100 });
        return climbs + dur.move + dur.enter;
      };
      const four = ctx.step({ label: 'K = 4: the line climbs' });
      double(four, KS[1]);
      four.hold(300);
      const eight = ctx.step({ label: 'K = 8: it climbs again' });
      double(eight, KS[2]);
      eight.hold(300);

      // Click 3, wow 2b: at K = 16 it is still rising.
      const still = ctx.step({ label: 'wow 2b: at K = 16 the ceiling is still rising' });
      const landed = double(still, KS[3]);
      kit.say(still, 'still', [landed, landed + 1000], { leaves: 'grows', leaveAt: landed - dur.micro });
      still.tween('.p2-k__adds', { opacity: [0, 1], scale: [1.8, 1] }, { at: landed + 100, dur: dur.enter, ease: 'back' });
      still.tween(stroke, { 'attr:x2': [SHOT.x1, kPoint(KS[3]).x] }, { at: landed + 600, dur: dur.enter, ease: 'inOut' });
      still.tween('.p2-k__past', { opacity: [0, 1] }, { at: landed + 600 });
      revealTitle(ctx, still, landed + 1000);
      still.hold(400);

      // Click 4: the practice; the drawing steps back, and the curve's label stays at full
      // strength: the slide says which label, as the practice asks.
      conclude(ctx.step({ label: 'recommendation: report the curve over K' }), { leaves: 'still', dims: '.p2-k__art' });
    },
  });
})();
