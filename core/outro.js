// The last slide: every source cited by any slide, in order of first use, with the slides
// that cite it. The project's own paper and draft are listed here and in no footer.
// Generated from the registry, so parts never edit a shared reference list.
(() => {
  'use strict';

  const D = window.Deck;
  const keys = D.slides
    .flatMap((slide) => slide.cite.map((c) => c.src))
    .filter((key, i, all) => all.indexOf(key) === i);

  // Where each source is used: the slide numbers that cite it.
  const usedOn = (key) => D.slides
    .map((slide, i) => (slide.cite.some((c) => c.src === key) ? i + 1 : 0))
    .filter(Boolean);

  const rows = keys.map((key) => {
    const s = D.sources[key];
    const who = (s.authors ?? s.short).replace(/\.$/, '');
    const on = usedOn(key);
    // A title that ends in its own mark (a question) gets no period after it.
    const title = /[.?!]$/.test(s.title) ? s.title : `${s.title}.`;
    return `<li><b>${who}.</b> ${title} <span class="dk-ref">${s.full ?? s.ref}</span> <span class="dk-used">slide${on.length > 1 ? 's' : ''} ${on.join(', ')}</span></li>`;
  }).join('');

  D.register({
    id: 'sources',
    part: 0,
    kicker: 'Sources',
    title: 'Every reported number traces to one of these',
    cues: [],
    cite: [],
    html: `
      <ol class="dk-sources">${rows}</ol>`,
    setup: (ctx) => {
      const enter = ctx.step();
      enter.show('.dk-sources li', { stagger: 40 });
    },
  });
})();
