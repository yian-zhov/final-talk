// Bibliography registry. A slide cites by key: cite: [{ src: 'course', where: 'Results 1' }].
// The footer prints `short, where` for the work of others; the final Sources slide prints
// `authors. title. full ?? ref` for every source. `own: true` marks a source of ours (the
// project's paper, its extended draft, the earlier talk): a footer does not print it, and
// the sources slide lists it with the slides that cite it (SPEC.md, section 7.17).
// Shared file. The project's own paper stands here twice, under two keys.
// `course` ("Our paper" in the short form) is the short paper written for the course, which
// the talk follows since 2026-12-03: its structure, its terms and its conclusions are the slides'.
// The snapshot is sources/course-paper/ (the PDF and its extracted text; sources/README.md
// has the digests). A cite's `where` names its section as the paper heads it ("Dataset",
// "Methods", "Results 3", "Conclusion"); the paper numbers no section and has no table or
// figure number.
// `paper` ("Our extended draft"; "Our paper" until 2026-12-03) is the longer v2
// draft, read in its TeX source: the snapshot sources/paper-v2-tex/ (sources/README.md has
// its commit and digests), whose section, table and figure numbers the cites use (in the main
// text they are those of the v2 draft PDF, sources/paper-v2-draft.pdf). It stays the source
// of a finer reading of a fact that the short paper also states. shared/facts.js names the
// file, the lines and the words behind every fact of either, and SPEC.md sections 7.13 and
// 7.14 record the change to v2 and to its TeX. Both carry the project's full title: the
// \title of main_v2.tex (line 41 of that snapshot, line breaks as spaces), which the short
// paper gives as its "Full title" (lines 10 and 11 of its text) and which is also the deck's
// title (shared/meta.js; tools/selftest.mjs compares them). Neither entry names an author:
// the authors' names stand on the title slide alone. The two differ in `ref`, by which the
// sources slide tells them apart. `talk1` is the special
// topic talk that this talk's second slide takes up (the deck of the sibling worktree,
// special-topic/). Every other entry is a paper of the v2 draft PDF's reference list (pages
// 17 to 21: title, authors and arXiv id as printed there, compared on 2026-11-19); none of
// those papers was opened for this deck.
// A part that needs another source registers it in its own file with Deck.addSources.
Deck.addSources({
  course: {
    short: 'Our paper',
    own: true,
    authors: 'This project',
    title: 'When Is a Resampling Ceiling a Ceiling? Bounds and Alarm Timing for Chain-of-Thought Prefix Monitors',
    ref: 'CS6120 final paper, 2026',
  },
  paper: {
    short: 'Our extended draft',
    own: true,
    authors: 'This project',
    title: 'When Is a Resampling Ceiling a Ceiling? Bounds and Alarm Timing for Chain-of-Thought Prefix Monitors',
    ref: 'extended draft (v2) of the CS6120 final paper, 2026',
  },
  talk1: {
    short: 'Our special topic talk',
    own: true,
    authors: 'This group',
    title: 'When Thoughts Stop Being Words',
    ref: 'CS6120 special topic, 2026',
  },
  korbak2025: {
    short: 'Korbak et al. 2025',
    authors: 'Korbak, Balesni, Barnes, Bengio, Benton, Bloom, et al.',
    title: 'Chain of Thought Monitorability: A New and Fragile Opportunity for AI Safety',
    ref: 'arXiv:2507.11473',
  },
  jia2026: {
    short: 'Jia et al. 2026',
    authors: 'Jia, Liu, Chong, et al.',
    title: 'The Window Is in the Reasoning: When LLM Agents Decide to Follow Prompt Injections',
    ref: 'arXiv:2610.24048',
  },
  // The paper's reference list has three entries of this author and year and prints this
  // one as "Young (2026c)" (page 21 of the PDF).
  young2026lie: {
    short: 'Young 2026c',
    authors: 'Young',
    title: 'Lie to Me: How Faithful Is Chain-of-Thought Reasoning in Open-Weight Reasoning Models?',
    ref: 'arXiv:2603.22582',
  },
  gema2024: {
    short: 'Gema et al. 2024',
    authors: 'Gema, Leang, Hong, et al.',
    title: 'Are We Done with MMLU?',
    ref: 'arXiv:2406.04127',
  },
  merrill2026: {
    short: 'Merrill & Srivastava 2026',
    authors: 'Merrill, Srivastava',
    title: 'The Point of No Return: Counterfactual Localization of Deceptive Commitment in Language-Model Reasoning',
    ref: 'arXiv:2605.17113',
  },
});
