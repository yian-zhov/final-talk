// Deck-wide facts: title, the authors and the three parts.
// `title` is the title of the paper's v2 (\title of main_v2.tex, line 41 of the snapshot
// sources/paper-v2-tex/, its line breaks as spaces), which the short paper gives as its "Full
// title" (lines 10 and 11 of its text, sources/course-paper/); tools/selftest.mjs compares
// the deck's title with both.
// Shared file. `authors` are the real names, in the order of the short paper (line 13 of its
// text; until 2026-12-03 the order of the project proposal); tools/selftest.mjs reads that
// line. `speakers` are the same names in the order they speak (the user's ruling of
// 2026-12-04; SPEC.md, section 7.20): the title slide, the one slide that shows a name, lists
// them in that order, each followed by the same mark and with "Speaker 1" to "Speaker 3"
// under it. Deck.configure (core/deck.js) refuses speakers who are not the authors, each
// once. No other slide and no line of the script says who presents.
// A part's `name` is the plain name of that third of the talk. The kicker over a slide's title
// does not show it: every slide of the talk sets its own kicker, "Part N · <course block>",
// with one of the six blocks the course asks a final presentation to have (SPEC.md, section 2;
// tools/selftest.mjs checks that all six stand on screen, in order).
Deck.configure({
  title: 'When Is a Resampling Ceiling a Ceiling? Bounds and Alarm Timing for Chain-of-Thought Prefix Monitors',
  course: 'CS6120 · Final Project',
  authors: ['Yizhang Cao', 'Yian Zhou', 'Sicheng Xue'],
  speakers: ['Sicheng Xue', 'Yian Zhou', 'Yizhang Cao'],
  parts: {
    1: { name: 'The problem and the data' },
    2: { name: 'How a prefix monitor is scored' },
    3: { name: 'What we found' },
  },
});
