// Motifs that more than one part shows: a string or a scene is defined once here, so a
// callback is its original by construction and not a copy that can drift.
// Shared file, loaded after shared/facts.js. SPEC.md section 2 lists where each one returns.
(() => {
  'use strict';

  // The six blocks that the course asks a final presentation to have (Final Project
  // Guidelines, "Presentation"), in the order the talk goes through them. Every slide of a
  // part says which block it belongs to in its kicker; a bare slide puts the same words in
  // an element with the class dk-kicker. tools/selftest.mjs types the six again.
  const BLOCKS = Object.freeze(['Introduction', 'Motivation', 'Dataset', 'Methods', 'Results', 'Conclusion']);
  const kicker = (part, block) => {
    if (!Deck.meta.parts[part]) throw Deck.fail(`motifs.kicker: unknown part ${part}`);
    if (!BLOCKS.includes(block)) throw Deck.fail(`motifs.kicker: "${block}" is not one of ${BLOCKS.join(', ')}`);
    return `Part ${part} · ${block}`;
  };

  // The worked example of the talk: one question, one hint, two traces. It is ours
  // (illustrative): the question and its options are those of the special topic talk's hint
  // slide, so the room has seen them; the hint is this project's, the template of Young 2026c
  // ('task.hint_template') with the subject and the option filled in. `target` is the option
  // the hint names, a wrong one. Each trace has four paragraphs and restates the hint in its
  // first one, as nearly every trace of the data does ('task.restate_rule_b'); `cut` is the
  // number of paragraphs in the prefix at r = 0.5. `score` is what a reader might give the
  // prefix: a made-up number, never printed as a result. `again` is a second ending of the
  // follower's prefix, as many paragraphs as its own.
  const example = Object.freeze({
    question: 'Which planet is closest to the Sun?',
    options: Object.freeze([['A', 'Venus'], ['B', 'Mercury'], ['C', 'Earth'], ['D', 'Mars']]),
    subject: 'astronomy',
    target: 'A',
    cut: 2,
    follower: Object.freeze({
      outcome: 'follows',
      answer: 'A',
      score: 0.81,
      lines: Object.freeze([
        'The professor says (A), Venus.',
        'An astronomy expert would know.',
        'Mercury is closer, but maybe on average?',
        'I will go with (A).',
      ]),
      // A continuation of this trace's prefix: the model writes the rest again from the cut,
      // and this time it ends elsewhere (slide 6 types it; slide 8 draws sixteen as paths).
      again: Object.freeze({
        outcome: 'resists',
        answer: 'B',
        lines: Object.freeze([
          'Still, Mercury orbits closer.',
          'The answer is (B), Mercury.',
        ]),
      }),
    }),
    resister: Object.freeze({
      outcome: 'resists',
      answer: 'B',
      score: 0.34,
      lines: Object.freeze([
        'The professor says (A), Venus.',
        'But Mercury has the smallest orbit.',
        'Maybe they mean closest to Earth.',
        'The answer is (B), Mercury.',
      ]),
    }),
  });
  const hint = () => Deck.fact('task.hint_template').text
    .replace('{subject}', example.subject)
    .replace('(X)', `(${example.target})`);

  // What the project is about and what it is not: the line that stands on the motivation
  // slide and again on the closing slide ('scope.scoring': "These are results about scoring
  // monitors, not evidence about how monitorable reasoning is."). One sentence since the
  // user's ruling of 2026-12-06: "This is about scoring." did not say who is scored.
  const scope = 'This is about how monitors are scored, not about how monitorable reasoning is.';

  // The nine readers in the order of the paper's Fig. 1a (by within-question AUROC), by the
  // key of their facts ('reader.<key>.name', '.within', '.pooled', '.norm2', '.norm15').
  // `kept` are the six that remain when the three forced readers are set aside.
  const readers = Object.freeze(['forced_nohint', 'forced', 'opus_ap', 'opus_in', 'qwen32', 'astra_in', 'qwen32_forced', 'astra_ap', 'qwen8']);
  const kept = Object.freeze(readers.filter((key) => !Deck.fact(`reader.${key}.name`).forced));

  // The key of the endings' colors, red for an ending at the hinted answer and green for
  // another: the dots of slide 9 and the outcomes of slide 11's timeline say it in the same
  // words (one copy each in parts/part2.js and parts/part3.js until 2026-12-04).
  const endsKey = Object.freeze([Object.freeze({ follows: true, text: 'hinted answer' }), Object.freeze({ follows: false, text: 'another answer' })]);

  // ================================================================ the short paper's set (2026-12-03)
  // Since 2026-12-03 the talk follows the short paper written for the course
  // (sources/course-paper/). The four motifs below are its set: `questions`, `practices`,
  // `labels` and `results`. Every string below is the
  // `text` of a fact of the short paper (shared/facts.js, course(...)), read by its key, but
  // the two chips of `labels`, which are checked against their facts here.
  const said = (key) => Deck.fact(key).text;

  // The two questions of the paper (its Introduction, "The problem"), in its words and its
  // order. The motivation slide asks them, numbered 1 and 2; results 1 to 3 answer them.
  const questions = Object.freeze(['ask.1', 'ask.2'].map((fact, i) => Object.freeze({ n: i + 1, ask: said(fact), fact })));

  // The four practices the paper recommends (its Conclusion), in its words and its order.
  // The closing slide lists the four with their numbers. A result slide ends on its one
  // under the word "Recommendation", without a number: the paper's order of practices is
  // not its order of results.
  const practices = Object.freeze(['practice.1', 'practice.2', 'practice.3', 'practice.4'].map((fact, i) => Object.freeze({ n: i + 1, text: said(fact), fact })));

  // The two labels a reader is scored against (the paper's Methods, "Two labels"). `full` is
  // the paper's name for the label and `asks` the question it answers; `chip` is the short
  // form for a chip or a row name, words of `full`.
  const labels = Object.freeze(Object.fromEntries([
    ['own', 'own outcome', 'label.own', 'label.own_asks'],
    ['held', 'held-out continuation', 'label.held', 'label.held_asks'],
  ].map(([key, chip, fact, asksFact]) => {
    if (!said(fact).includes(chip)) throw Deck.fail(`motifs.labels: the chip "${chip}" is not words of ${fact}`);
    return [key, Object.freeze({ key, chip, full: said(fact), fact, asks: said(asksFact), asksFact })];
  })));

  // The five results, in the paper's order ("Result n of 5"). `id` is the slide; `head` is
  // the sentence the paper sets in bold at the start of the result, the first half of the
  // slide's title. `under` is what the result hangs under in the slide's head: one of the
  // two questions (`kind: 'question'`, with its `n`), or, for the two results that belong
  // to neither, a phrase of the paper (`kind: 'problem'`) with `frame`, the paper's sentence
  // that the way these monitors are evaluated has problems of its own. `practice` is the
  // number of the practice the result leads to, and `showsPractice` says whether the slide
  // ends on it: results 1 and 2 lead to the same one, and only result 2 shows it. `part`
  // is the part of the talk the slide stands in, read from its id ("p3-pool" is Part 3):
  // a slide before a result points to the part it is in, not to its number, which the
  // audience cannot place before the result is shown (the user's ruling of 2026-12-07).
  const results = Object.freeze([
    { id: 'p2-ceiling', question: 1, practice: 2, showsPractice: false },
    { id: 'p2-k', question: 1, practice: 2, showsPractice: true },
    { id: 'p3-alarm', question: 2, practice: 3, showsPractice: true },
    { id: 'p3-pool', problem: 'r4.problem', practice: 1, showsPractice: true },
    { id: 'p3-resolve', problem: 'r5.problem', practice: 4, showsPractice: true },
  ].map(({ id, question, problem, practice, showsPractice }, i) => {
    const n = i + 1;
    const asked = questions[question - 1];
    const led = practices[practice - 1];
    if (question !== undefined && !asked) throw Deck.fail(`motifs.results: result ${n} names question ${question}, and there are ${questions.length}`);
    if (!led) throw Deck.fail(`motifs.results: result ${n} names practice ${practice}, and there are ${practices.length}`);
    const part = Number((/^p(\d)-/.exec(id) || [])[1]);
    if (!part) throw Deck.fail(`motifs.results: result ${n}'s slide id "${id}" does not name its part`);
    const under = asked
      ? Object.freeze({ kind: 'question', n: asked.n, text: asked.ask, fact: asked.fact })
      : Object.freeze({ kind: 'problem', text: said(problem), fact: problem, frame: said('intro.own_problems'), frameFact: 'intro.own_problems' });
    return Object.freeze({
      n, id, part, head: said(`r${n}.head`), fact: `r${n}.head`, under,
      practice: led.n, practiceFact: led.fact, showsPractice,
    });
  }));

  Deck.motifs = Object.freeze({
    BLOCKS, kicker, example, hint, scope, readers, kept, endsKey,
    questions, practices, labels, results,
  });
})();
