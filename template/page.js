// Turns content.json and settings.json (already read and checked by build.js) into the three pages.
// Nothing here holds words or facts; change those in content.json.

const esc = (s) =>
  String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Text with [BLANKS] shows the blank as a dashed tag so nobody mistakes it for a fact.
const fmt = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<mark class="blank">[$1]</mark>');

const paras = (list, cls) => (list || []).map((p) => `<p${cls ? ` class="${cls}"` : ''}>${fmt(p)}</p>`).join('\n');

// A photo, or a grey box that says which photo belongs there.
function pic(ctx, file, alt, opts = {}) {
  const src = ctx.photo(file);
  const cls = opts.cls ? ` ${opts.cls}` : '';
  if (!src) return `<div class="photo photo-missing${cls}" role="img" aria-label="${esc(alt)}"><span>Photo: ${esc(alt)}</span></div>`;
  const eager = opts.eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
  const pos = opts.position ? ` style="object-position:${esc(opts.position)}"` : '';
  return `<img class="photo${cls}" src="${esc(src)}" alt="${esc(alt)}"${eager}${pos} decoding="async">`;
}

function stars(rating) {
  const width = (Math.max(0, Math.min(5, rating)) * 24).toFixed(1);
  const five = [0, 1, 2, 3, 4]
    .map((i) => `<path transform="translate(${i * 24} 0)" d="M12 1.6l3.1 6.5 7.1.9-5.2 4.9 1.3 7-6.3-3.4-6.3 3.4 1.3-7L1.8 9l7.1-.9z"/>`)
    .join('');
  return (
    `<svg class="stars" viewBox="0 0 120 22" width="110" height="20" aria-hidden="true">` +
    `<defs><clipPath id="starclip"><rect width="${width}" height="22"/></clipPath></defs>` +
    `<g class="stars-off">${five}</g><g class="stars-on" clip-path="url(#starclip)">${five}</g></svg>`
  );
}

const arrow = '<svg class="ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const pin = '<svg class="ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 1 1 13 0c0 4.8-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>';

// ---------- shared pieces ----------

function head(ctx, title, description, pathDir) {
  const { look, assets, content } = ctx;
  const url = ctx.siteUrl + pathDir;
  return `<!doctype html>
<html lang="en" data-motion="${look.motion > 0 ? 'on' : 'off'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${look.green}">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='32' fill='${look.green}'/><text x='32' y='42' font-family='Arial,sans-serif' font-weight='900' font-size='26' text-anchor='middle' fill='${look.black}'>239</text></svg>`)}">
<link rel="preload" href="${ctx.base}assets/fonts/rubik-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${ctx.base}assets/fonts/rubik-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
:root{--green:${look.green};--green-deep:${look.greenDeep};--green-soft:${look.greenSoft};--black:${look.black};--paper:${look.paper};--mint:${look.mint};--ink-soft:${look.inkSoft};--rule:${look.rule};--corners:${look.corners};--motion:${look.motion};--font-base:"${ctx.base}assets/fonts/"}
</style>
<link rel="stylesheet" href="${esc(assets.css)}">
</head>
<body>
<script>document.documentElement.classList.add('js')</script>
<p class="ribbon">${fmt(content.draftNote)}</p>`;
}

function header(ctx, current) {
  const { content, base, assets } = ctx;
  const link = (href, label, key) => `<a class="nav-${key}" href="${href}"${current === key ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  return `
<header class="top">
  <div class="wrap top-row">
    <a class="brand" href="${base}" aria-label="${esc(content.gym.name)} home"><img src="${esc(assets.logo)}" alt="${esc(content.gym.name)}" width="180" height="37"></a>
    <nav class="top-nav" aria-label="Main">
      ${link(`${base}coaches/`, 'Coaches', 'coaches')}
      ${link(`${base}#times`, 'Class times', 'times')}
      ${link(`${base}#prices`, 'Prices', 'prices')}
      <a class="btn btn-black btn-sm" href="${base}#free-class">${esc(content.home.navButton || content.home.button)}</a>
    </nav>
  </div>
</header>`;
}

function footer(ctx) {
  const { content, base } = ctx;
  const g = content.gym;
  return `
<footer class="foot sec sec-black">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <p class="foot-name">${esc(g.name)}</p>
        <p>${fmt(content.footer.line)}</p>
        <p><a href="mailto:${esc(g.email)}">${esc(g.email)}</a><br>Phone: ${fmt(g.phone)}</p>
      </div>
      <ul class="foot-links">
        <li><a href="${base}#free-class">${esc(content.home.navButton || content.home.button)}</a></li>
        <li><a href="${base}coaches/">Coaches</a></li>
        <li><a href="${esc(g.scheduleUrl)}" rel="noopener">Live schedule</a></li>
        <li><a href="${esc(g.instagram)}" rel="noopener">Instagram</a></li>
        <li><a href="${esc(g.facebook)}" rel="noopener">Facebook</a></li>
        <li><a href="${base}learn-more/">${esc(content.footer.learnMore)}</a></li>
      </ul>
    </div>
    ${content.footer.photosNote ? `<p class="foot-small">${fmt(content.footer.photosNote)}</p>` : ''}
    ${content.footer.gymSoftwareNote ? `<p class="foot-small">${fmt(content.footer.gymSoftwareNote)}</p>` : ''}
    <p class="foot-small">&copy; ${ctx.year} ${esc(g.name)}. Draft preview.</p>
  </div>
</footer>
<script src="${esc(ctx.assets.js)}" defer></script>
</body>
</html>
`;
}

function ratingLink(ctx, cls) {
  const r = ctx.content.reviews;
  if (!r || !r.rating) return '';
  return `<a class="rating ${cls || ''}" href="${esc(r.url)}" rel="noopener">${stars(r.rating)}<span><strong>${esc(r.rating)}</strong> on ${esc(r.source)} from ${esc(r.count)} reviews</span></a>`;
}

function form(ctx) {
  const f = ctx.content.home.form;
  const radios = f.experienceOptions
    .map(
      (o, i) =>
        `<label class="chip"><input type="radio" name="experience" value="${esc(o)}"${i === 0 ? ' required' : ''}><span>${esc(o)}</span></label>`
    )
    .join('\n          ');
  return `
<section class="sec sec-paper" id="free-class" aria-labelledby="form-title">
  <div class="wrap">
    <div class="form-card" data-rise data-title="${esc(fmt(f.title))}" data-intro="${esc(fmt(f.intro))}" data-button="${esc(fmt(f.button))}"${f.dropIn ? ` data-dropin-title="${esc(fmt(f.dropIn.title))}" data-dropin-intro="${esc(fmt(f.dropIn.intro))}" data-dropin-button="${esc(fmt(f.dropIn.button))}"` : ''}>
      <div class="form-intro">
        <h2 id="form-title">${fmt(f.title)}</h2>
        <p class="lede">${fmt(f.intro)}</p>
      </div>
      <form class="lead${f.dayLabel ? ' has-day' : ''}" method="post" action="#free-class" data-mode="demo" data-endpoint="" data-send-error="${esc(f.sendError || '')}" novalidate>
        <div class="field">
          <label for="f-name">${esc(f.nameLabel)}</label>
          <input id="f-name" name="name" type="text" autocomplete="name" required>
        </div>
        <div class="field">
          <label for="f-phone">${esc(f.phoneLabel)}</label>
          <input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required>
        </div>
        <div class="field">
          <label for="f-class">${esc(f.classLabel)}</label>
          <select id="f-class" name="classTime" required>
            <option value="" selected disabled>${esc(f.classPlaceholder || 'Pick a class')}</option>
            ${f.classOptions.map((o) => `<option>${esc(o)}</option>`).join('\n            ')}
          </select>
        </div>
        ${f.dayLabel ? `<div class="field field-day">
          <label for="f-day">${esc(f.dayLabel)}</label>
          <input id="f-day" name="day" type="text" autocomplete="off"${f.dayPlaceholder ? ` placeholder="${esc(f.dayPlaceholder)}"` : ''}>
        </div>` : ''}
        <fieldset class="field">
          <legend>${esc(f.experienceLabel)}</legend>
          <div class="chips">
          ${radios}
          </div>
        </fieldset>
        <p class="form-error" hidden>${esc(f.error || 'Please fill in every part so we know who to expect.')}</p>
        <button class="btn btn-black btn-big" type="submit">${fmt(f.button)}</button>
        <p class="form-demo">${esc(f.demoNote)}</p>
      </form>
      <div class="form-done" hidden tabindex="-1">
        <p class="form-done-title">${esc(f.successTitle || 'Done.')}</p>
        <p>${fmt(f.success)}</p>
      </div>
    </div>
  </div>
</section>`;
}

// ---------- home ----------

function renderHome(ctx) {
  const { content, base } = ctx;
  const h = content.home;
  const g = content.gym;
  const r = content.reviews;

  const hero = `
<section class="hero sec-mint" aria-labelledby="hero-title">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <h1 id="hero-title">${fmt(h.headline)}</h1>
      <p class="lede">${fmt(h.subline)}</p>
      <div class="hero-cta">
        <a class="btn btn-green btn-big" href="#free-class">${esc(h.button)}</a>
        ${ratingLink(ctx, 'rating-hero')}
      </div>
      ${h.dropIn.heroLink ? `<p class="hero-alt"><a class="link-arrow" href="#drop-in">${esc(h.dropIn.heroLink)} ${arrow}</a></p>` : ''}
    </div>
    <div class="hero-pic blob" data-rise>${pic(ctx, h.heroPhoto.file, h.heroPhoto.alt, { eager: true, position: h.heroPhoto.position })}</div>
  </div>
</section>`;

  const dropIn = `
<section class="sec sec-black fast" id="drop-in" aria-labelledby="fast-title">
  <div class="wrap">
    <div class="fast-card" data-rise>
      <div class="fast-head">
        <h2 id="fast-title">${fmt(h.dropIn.title)}</h2>
        <p>${fmt(h.dropIn.line)}</p>
      </div>
      <dl class="fast-facts">
        <div class="fast-time"><dt>Weekdays</dt><dd>${esc(h.schedule.rows[0].times.join(', '))}</dd></div>
        <div class="fast-time"><dt>Saturday</dt><dd>${esc(h.schedule.rows[1].times.join(', '))}</dd></div>
        <div><dt>Drop-in</dt><dd>${fmt(h.dropIn.price)}</dd></div>
        <div><dt>Where</dt><dd><a href="${esc(g.address.mapUrl)}" rel="noopener">${esc(g.address.street)}</a></dd></div>
      </dl>
      <a class="btn btn-outline" href="#free-class" data-experience="Just visiting">${esc(h.dropIn.button)} ${arrow}</a>
    </div>
  </div>
</section>`;

  const steps = h.firstClass.steps
    .map(
      (s, i) => `
      <li data-rise>
        <span class="step-num" aria-hidden="true">${i + 1}</span>
        <div><h3>${fmt(s.title)}</h3><p>${fmt(s.text)}</p></div>
      </li>`
    )
    .join('');
  const firstClass = `
<section class="sec sec-paper" id="first-class" aria-labelledby="first-title">
  <div class="wrap narrow">
    <h2 id="first-title">${fmt(h.firstClass.title)}</h2>
    <p class="lede">${fmt(h.firstClass.intro)}</p>
    <ol class="steps">${steps}
    </ol>
    ${h.firstClass.introSeries ? `<div class="aside" data-rise><h3>${fmt(h.firstClass.introSeries.title)}</h3><p>${fmt(h.firstClass.introSeries.text)}</p></div>` : ''}
    <p class="center"><a class="btn btn-green btn-big" href="#free-class">${esc(h.firstClass.button)}</a></p>
  </div>
</section>`;

  const rows = h.schedule.rows
    .map(
      (row) => `
      <div class="times-row" data-rise>
        <h3>${esc(row.days)}</h3>
        <ul class="pills">${row.times.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>`
    )
    .join('');
  const schedule = `
<section class="sec sec-mint" id="times" aria-labelledby="times-title">
  <div class="wrap narrow">
    <h2 id="times-title">${fmt(h.schedule.title)}</h2>
    <p class="lede">${fmt(h.schedule.intro)}</p>
    <div class="times">${rows}
    </div>
    ${h.schedule.openGym ? `<p class="note">${fmt(h.schedule.openGym)}</p>` : ''}
    <p class="more"><a class="link-arrow" href="${esc(g.scheduleUrl)}" rel="noopener">${esc(h.schedule.scheduleLink)} ${arrow}</a></p>
  </div>
</section>`;

  const plans = h.prices.plans
    .map(
      (p, i) => `
      <li class="plan plan-${i}" data-rise>
        <h3>${fmt(p.name)}</h3>
        <p class="plan-price"><strong>${esc(p.price)}</strong> <span>${esc(p.per)}</span></p>
        <p>${fmt(p.note)}</p>
      </li>`
    )
    .join('');
  const prices = `
<section class="sec sec-paper" id="prices" aria-labelledby="prices-title">
  <div class="wrap">
    <h2 id="prices-title">${fmt(h.prices.title)}</h2>
    <p class="lede">${fmt(h.prices.intro)}</p>
    <ul class="plans">${plans}
    </ul>
    <p class="note narrow">${fmt(h.prices.also)}</p>
  </div>
</section>`;

  const quotes = (r.quotes || [])
    .map(
      (q, i) => `
      <li class="quote quote-${i}" data-rise>
        <blockquote><p>${fmt(q.text)}</p></blockquote>
        <p class="quote-name">${fmt(q.name)}</p>
      </li>`
    )
    .join('');
  const reviews = `
<section class="sec sec-green" id="reviews" aria-labelledby="reviews-title">
  <div class="wrap">
    <div class="reviews-head">
      <h2 id="reviews-title">${fmt(h.reviewsSection.title)}</h2>
      <p class="rating-big"><strong>${esc(r.rating)}</strong>${stars(r.rating)}<span>${esc(r.count)} ${esc(r.source)} reviews, ${esc(r.asOf)}</span></p>
    </div>
    <ul class="quotes">${quotes}
    </ul>
    <p><a class="btn btn-black" href="${esc(r.url)}" rel="noopener">${esc(h.reviewsSection.link)} ${arrow}</a></p>
  </div>
</section>`;

  const faces = (h.coachesTeaser.faces || [])
    .map((file, i) => {
      const coach = content.coaches.find((c) => c.photo === file);
      const first = coach ? coach.name.split(' ')[0] : '';
      return `<li>${pic(ctx, file, coach ? `Coach ${coach.name}` : 'Coach', { cls: 'face' })}${first ? `<span>${esc(first)}</span>` : ''}</li>`;
    })
    .join('');
  const coaches = `
<section class="sec sec-paper" id="coaches" aria-labelledby="coaches-title">
  <div class="wrap coaches-teaser" data-rise>
    <ul class="faces">${faces}</ul>
    <div>
      <h2 id="coaches-title">${fmt(h.coachesTeaser.title)}</h2>
      <p class="lede">${fmt(h.coachesTeaser.text)}</p>
      <a class="link-arrow" href="${base}coaches/">${esc(h.coachesTeaser.button)} ${arrow}</a>
    </div>
  </div>
</section>`;

  const photos = (h.community.photos || [])
    .map((p, i) => `<li class="col-${i}" data-rise>${pic(ctx, p.file, p.alt)}</li>`)
    .join('');
  const community = `
<section class="sec sec-black" id="community" aria-labelledby="community-title">
  <div class="wrap">
    <div class="community-head">
      <h2 id="community-title">${fmt(h.community.title)}</h2>
      <p class="lede">${fmt(h.community.text)}</p>
    </div>
    <ul class="collage">${photos}</ul>
    <ul class="pills pills-dark events">${h.community.events.map((e) => `<li>${fmt(e)}</li>`).join('')}</ul>
  </div>
</section>`;

  const location = `
<section class="sec sec-mint" id="location" aria-labelledby="location-title">
  <div class="wrap loc-grid">
    <div class="loc-pic blob blob-2" data-rise>${pic(ctx, h.location.photo.file, h.location.photo.alt)}</div>
    <div class="loc-text">
      <h2 id="location-title">${fmt(h.location.title)}</h2>
      <p class="loc-address">${pin}<span>${esc(g.address.street)}<br>${esc(g.address.cityStateZip)}</span></p>
      <p>${fmt(g.address.landmark)} ${fmt(g.building)}</p>
      <h3>${fmt(h.location.hoursTitle)}</h3>
      <dl class="hours">${h.location.hours.map((row) => `<div><dt>${esc(row.days)}</dt><dd>${fmt(row.times)}</dd></div>`).join('')}</dl>
      <p><a class="btn btn-black" href="${esc(g.address.mapUrl)}" rel="noopener">${esc(h.location.mapButton)} ${arrow}</a></p>
    </div>
  </div>
</section>`;

  return (
    head(ctx, `${g.name}: a friendly CrossFit gym in ${g.town}`, `${h.headline} ${h.subline}`, '') +
    header(ctx, 'home') +
    `<main>` +
    hero +
    firstClass +
    dropIn +
    schedule +
    prices +
    reviews +
    coaches +
    community +
    location +
    form(ctx) +
    `</main>` +
    footer(ctx)
  );
}

// ---------- coaches ----------

function renderCoaches(ctx) {
  const { content, base } = ctx;
  const p = content.coachesPage;
  const cards = content.coaches
    .map(
      (c, i) => `
      <li class="coach${i % 2 ? ' coach-flip' : ''}" data-rise>
        <div class="coach-pic">${pic(ctx, c.photo, `Coach ${c.name}`)}</div>
        <div class="coach-text">
          <h2>${fmt(c.name)}</h2>
          ${c.role ? `<p class="coach-role">${fmt(c.role)}</p>` : ''}
          ${paras(c.bio)}
        </div>
      </li>`
    )
    .join('');
  return (
    head(ctx, `Coaches at ${content.gym.name}`, p.intro, 'coaches/') +
    header(ctx, 'coaches') +
    `<main>
<section class="hero hero-sub sec-mint">
  <div class="wrap narrow">
    <h1>${fmt(p.title)}</h1>
    <p class="lede">${fmt(p.intro)}</p>
  </div>
</section>
<section class="sec sec-paper">
  <div class="wrap">
    <ol class="coach-list">${cards}
    </ol>
    <p class="note narrow">${fmt(p.note)}</p>
    <p class="center"><a class="btn btn-green btn-big" href="${base}#free-class">${esc(p.button)}</a></p>
  </div>
</section>
</main>` +
    footer(ctx)
  );
}

// ---------- learn more ----------

function renderLearnMore(ctx) {
  const { content, base } = ctx;
  const p = content.learnMorePage;
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const sections = p.sections
    .map((s) => {
      let out = `<section class="learn-sec" id="${slug(s.title)}" data-rise><h2>${fmt(s.title)}</h2>${paras(s.paragraphs)}`;
      if (s.list) out += `<ul class="learn-list">${s.list.map((li) => `<li>${fmt(li)}</li>`).join('')}</ul>`;
      if (s.after) out += paras(s.after);
      if (s.credit) out += `<p class="credit">${fmt(s.credit)}</p>`;
      if (s.link) out += `<p><a class="link-arrow" href="${esc(s.link.url)}" rel="noopener">${esc(s.link.text)} ${arrow}</a></p>`;
      if (s.sample) {
        out += `<div class="sample"><h3>${fmt(s.sample.title)}</h3>${s.sample.blocks
          .map((b) => `<div class="sample-block"><h4>${fmt(b.name)}</h4><ul>${b.lines.map((l) => `<li>${fmt(l)}</li>`).join('')}</ul></div>`)
          .join('')}</div>`;
      }
      return out + `</section>`;
    })
    .join('\n');
  const toc = p.sections.map((s) => `<li><a href="#${slug(s.title)}">${esc(s.title)}</a></li>`).join('');
  return (
    head(ctx, `Learn more: ${content.gym.name}`, p.intro, 'learn-more/') +
    header(ctx, 'learn') +
    `<main>
<section class="hero hero-sub sec-mint">
  <div class="wrap narrow">
    <h1>${fmt(p.title)}</h1>
    <p class="lede">${fmt(p.intro)}</p>
    <ul class="pills toc">${toc}</ul>
  </div>
</section>
<section class="sec sec-paper">
  <div class="wrap narrow learn">
    ${sections}
    <p class="center"><a class="btn btn-green btn-big" href="${base}#free-class">${esc(content.home.button)}</a></p>
  </div>
</section>
</main>` +
    footer(ctx)
  );
}

function renderPlain(ctx, title, text) {
  return (
    head(ctx, title, text, '') +
    header(ctx, '') +
    `<main><section class="hero hero-sub sec-mint"><div class="wrap narrow"><h1>${esc(title)}</h1><p class="lede">${esc(text)}</p><p><a class="btn btn-green" href="${ctx.base}">Back to the homepage</a></p></div></section></main>` +
    footer(ctx)
  );
}

module.exports = { renderHome, renderCoaches, renderLearnMore, renderPlain };
