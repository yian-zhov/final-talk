// Bibliography registry. A slide cites by key: cite: [{ src: 'course', where: 'Results 1' }].
// The footer prints `short, where` for the work of others; the final Sources slide prints
// `authors. title. full ?? ref` for every source. `own: true` marks a source of ours (the
// project's paper, its extended draft): a footer does not print it, and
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
// the authors' names stand on the title slide alone. The two differ in `authors` ("This
// project, course paper" and "This project, extended draft") and in `ref` ("CS6120 final
// paper (short version), 2026" and "longer v2 draft of the same paper, 2026"), by which the
// sources slide tells them apart. Every other entry is a paper of the v2 draft PDF's reference list (pages
// 17 to 21: title, authors and arXiv id as printed there, compared on 2026-11-19); none of
// those papers was opened for this deck. (Until the user's ruling of 2026-12-07 the list
// had two more: `talk1`, the special topic talk, and `korbak2025`, both cited by slide 2's
// bridge from that talk and by nothing else.)
// A part that needs another source registers it in its own file with Deck.addSources.
Deck.addSources({
  course: {
    short: 'Our paper',
    own: true,
    authors: 'This project, course paper',
    title: 'When Is a Resampling Ceiling a Ceiling? Bounds and Alarm Timing for Chain-of-Thought Prefix Monitors',
    ref: 'CS6120 final paper (short version), 2026',
  },
  // `authors` tells this row of the sources slide from the short paper's, which has the
  // same title (since the cold read of 2026-12-07: both rows opened on "This project.").
  // Since the second cold read of that day both rows say which paper they are: the short
  // paper's row was "This project. ... CS6120 final paper, 2026" and this one's reference
  // "v2 of the CS6120 final paper, 2026", and readers could not tell the two apart.
  paper: {
    short: 'Our extended draft',
    own: true,
    authors: 'This project, extended draft',
    title: 'When Is a Resampling Ceiling a Ceiling? Bounds and Alarm Timing for Chain-of-Thought Prefix Monitors',
    ref: 'longer v2 draft of the same paper, 2026',
  },
  jia2026: {
    short: 'Jia et al. 2026',
    authors: 'Jia, Liu, Chong, et al.',
    title: 'The Window Is in the Reasoning: When LLM Agents Decide to Follow Prompt Injections',
    ref: 'arXiv:2610.24048',
  },
  // The short paper cites it as "Young (2026)" (line 102 of its text), and the deck has this
  // one entry of the author, so the footer prints the name and the year as the sources
  // slide's row can be found by. (The extended draft's reference list has three entries of
  // this author and year and prints this one as "Young (2026c)", page 21 of the PDF; until
  // the cold read of 2026-12-07 the footer carried that letter, which pointed at nothing on
  // the sources slide.)
  young2026lie: {
    short: 'Young 2026',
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
});
