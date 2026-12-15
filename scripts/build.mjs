import { cp, mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { posix, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, photos, statuses, initiativeStatus, pillarSlugs, pillars, phases, months, costRows, reservePercent, sponsorTarget, nonBreakfastMonthly, calculatorDefaults } from '../content/site.mjs';
import { copy } from '../content/copy.mjs';
import { initiatives } from '../content/initiatives.mjs';
import { research } from '../content/research.mjs';
import { rules } from '../public/assets/calculator.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(process.env.IHSAN_DIST || resolve(project, 'dist'));
const base = process.env.IHSAN_SITE_URL || (site.customOrigin ? site.customOrigin : 'https://' + site.owner + '.github.io/' + site.repository);
const siteURL = new URL(base.replace(/\/+$/, '') + '/');
if (siteURL.protocol !== 'https:' && siteURL.hostname !== 'localhost') throw new Error('The published site URL must use HTTPS.');
const published = process.env.IHSAN_PUBLICATION === 'approved';
const [stylesheet, appScript, calculation] = await Promise.all(['style.css','site.mjs','calculator.mjs'].map(file => readFile(resolve(project,'public','assets',file),'utf8')));
const assetVersion = createHash('sha256').update(JSON.stringify([stylesheet, appScript, calculation])).digest('hex').slice(0, 12);
const stylesheetPath = 'assets/style.' + assetVersion + '.css';
const scriptPath = 'assets/site.' + assetVersion + '.mjs';
const calculationFile = 'calculator.' + assetVersion + '.mjs';
const contacts = site.contact.filter(entry => entry.label?.ms && entry.label?.en && /^(https:\/\/|mailto:)/.test(entry.url));
const locales = ['ms', 'en'];
const routes = {
  home: ['', ''],
  about: ['kenali-saya/', 'about/'],
  manifesto: ['manifesto/', 'manifesto/'],
  issues: ['isu-semasa/', 'issues/'],
  roadmap: ['pelan-tindakan/', 'roadmap/'],
  transparency: ['ketelusan/', 'transparency/'],
  finance: ['ketelusan/kewangan/', 'transparency/finance/'],
  governance: ['ketelusan/akauntabiliti/', 'transparency/accountability/'],
  research: ['ketelusan/kajian/', 'transparency/research/'],
  faq: ['soalan-lazim/', 'faq/'],
  ...(contacts.length ? { connect: ['hubungi/', 'connect/'] } : {}),
  missing: ['404/', '404/'],
};
for (const slug of pillarSlugs) routes[slug] = ['manifesto/' + slug + '/', 'manifesto/' + slug + '/'];
for (const [slug] of initiatives) routes[slug] = ['manifesto/inisiatif/' + slug + '/', 'manifesto/initiatives/' + slug + '/'];

const pathFor = (key, locale) => locale + '/' + routes[key][locales.indexOf(locale)];
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const pad = number => String(number).padStart(2, '0');
const sum = values => values.reduce((acc, value) => acc + value, 0);
const monthsTotal = months.map((_, index) => sum(costRows.map(row => row[2][index])));
const annual = sum(monthsTotal);
const reserve = Math.round(annual * reservePercent / 100);
const totals = [monthsTotal[2], annual, reserve, annual + reserve, sponsorTarget];
const sourceMap = new Map(research.map(source => [source.id, source]));
const table = (caption, headers, body) => '<div class="table-wrap" tabindex="0" role="region" aria-label="' + escape(caption) + '"><table><caption>' + escape(caption) + '</caption><thead><tr>' + headers.map(h => '<th scope="col">' + escape(h) + '</th>').join('') + '</tr></thead><tbody>' + body.map(row => '<tr>' + row.map((cell, index) => index ? '<td>' + cell + '</td>' : '<th scope="row">' + cell + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
const paragraph = value => '<p>' + escape(value) + '</p>';
const block = (id, label, inner, extra = '') => '<section id="' + id + '" class="section ' + extra + '"><h2>' + escape(label) + '</h2>' + inner + '</section>';
const mainNav = ['home','about','manifesto','issues','roadmap','transparency','faq'];
const fileTypes = ['avif','webp','jpg','jpeg','png'];
const imageFiles = {};

for (const [key, spec] of Object.entries({ ...photos, activities: undefined, ...Object.fromEntries(photos.activities.map((item, n) => ['activity-' + n, item])) })) {
  if (process.env.IHSAN_SKIP_PHOTOS === '1' || !spec || !/^[\w-]+\/[\w/-]+$/.test(spec.stem) || !spec.alt?.ms || !spec.alt?.en || !Number.isInteger(spec.width) || !Number.isInteger(spec.height) || spec.width < 1 || spec.height < 1) continue;
  for (const extension of fileTypes) {
    const path = 'images/' + spec.stem + '.' + extension;
    try {
      await access(resolve(project, 'public', path));
      imageFiles[key] = { ...spec, path };
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
}

function layout({ path, t, name, title, description, alternate, canonical, noindex, body, chrome = true, root = false, mainClass = '' }) {
  const relative = target => {
    const href = posix.relative(path, target) || '.';
    return escape(href + (target.endsWith('/') ? '/' : ''));
  };
  const absolute = target => escape(new URL(target, siteURL).href);
  const routeHref = (key, locale = name) => relative(pathFor(key, locale));
  const to = (key, label = t.nav[key], className = '') => '<a' + (className ? ' class="' + className + '"' : '') + ' href="' + routeHref(key) + '">' + escape(label) + '</a>';
  const lang = '<nav class="language" aria-label="' + escape(t.actions.language) + '">' + locales.map(locale => {
    const href = relative(alternate[locale]);
    return '<a href="' + href + '" data-target="' + href + '" data-language="' + locale + '" hreflang="' + copy[locale].locale + '" lang="' + copy[locale].locale + '"' + (!root && locale === name ? ' aria-current="true"' : '') + '>' + (locale === 'ms' ? 'BM' : 'EN') + '</a>';
  }).join('') + '</nav>';
  const image = (key, loading = 'lazy') => {
    const spec = imageFiles[key];
    if (!spec) return '';
    return '<figure class="photo"><img src="' + relative(spec.path) + '" width="' + spec.width + '" height="' + spec.height + '" alt="' + escape(spec.alt[name]) + '" loading="' + loading + '" decoding="async">' + (spec.caption?.[name] ? '<figcaption>' + escape(spec.caption[name]) + '</figcaption>' : '') + '</figure>';
  };
  const related = (key, text) => '<a href="' + routeHref(key) + '">' + escape(text) + ' <span aria-hidden="true">↗</span></a>';
  const brand = '<a class="brand" href="' + routeHref('home') + '">' + (imageFiles.logo ? '<img width="36" height="36" src="' + relative(imageFiles.logo.path) + '" alt="" aria-hidden="true">' : '<span class="brand-glyph" aria-hidden="true">i</span>') + '<span>HAZRUL HAZIQ<small>GAGASAN IHSAN 2027</small></span></a>';
  const active = path === pathFor('home', name) ? 'home' : mainNav.find(key => key !== 'home' && path.startsWith(pathFor(key, name)));
  const navigation = mainNav.map(key => '<a href="' + routeHref(key) + '"' + (key === active ? ' aria-current="' + (path === pathFor(key, name) ? 'page' : 'location') + '"' : '') + '>' + escape(t.nav[key]) + '</a>').join('');
  const header = '<header class="top"><div class="shell top-inner">' + brand + '<nav class="desktop-nav" aria-label="' + escape(t.actions.nav) + '">' + navigation + '</nav>' + lang + '<details class="mobile-nav" data-menu><summary>' + escape(t.actions.menu) + '</summary><nav aria-label="' + escape(t.actions.nav) + '">' + navigation + '</nav></details></div></header>';
  const footer = '<footer class="footer"><div class="shell footer-inner"><div>' + brand + '<p>' + escape(t.disclaimer) + '</p></div><nav aria-label="' + escape(t.actions.footer) + '">' + ['faq','finance','governance','research', ...(contacts.length ? ['connect'] : [])].map(key => to(key)).join('') + '<a href="' + escape(sourceMap.get('U7').url) + '">iStudent UNISEL ↗</a></nav><p class="fine">© ' + site.year + ' ' + escape(site.name) + '</p></div></footer>';
  const hrefs = locales.map(locale => '<link rel="alternate" hreflang="' + copy[locale].locale + '" href="' + absolute(alternate[locale]) + '">').join('');
  const sharePath = imageFiles.social?.path ?? 'assets/social-cover.png';
  const shareAlt = imageFiles.social?.alt[name] ?? site.project + ' · ' + site.name;
  return '<!doctype html><html lang="' + t.locale + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + escape(title) + '</title><meta name="description" content="' + escape(description) + '">' +
    (noindex ? '<meta name="robots" content="noindex,follow">' : '') + '<link rel="canonical" href="' + absolute(canonical) + '">' + hrefs +
    '<link rel="alternate" hreflang="x-default" href="' + absolute(root ? '' : alternate.ms) + '"><meta property="og:type" content="website"><meta property="og:title" content="' + escape(title) + '"><meta property="og:description" content="' + escape(description) + '"><meta property="og:url" content="' + absolute(canonical) + '"><meta property="og:locale" content="' + (name === 'ms' ? 'ms_MY' : 'en_MY') + '"><meta property="og:image" content="' + absolute(sharePath) + '"><meta property="og:image:alt" content="' + escape(shareAlt) + '"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="' + relative('assets/icon.png') + '"><link rel="stylesheet" href="' + relative(stylesheetPath) + '"><script type="module" src="' + relative(scriptPath) + '"></script></head><body' + (root ? ' data-entry' : '') + '>' +
    '<a class="skip" href="#main">' + escape(t.actions.skip) + '</a>' + (chrome ? header : '') + '<main id="main" tabindex="-1" class="' + mainClass + '">' + body({ relative, routeHref, to, image, lang, related }) + '</main>' + (chrome ? footer : '') + '</body></html>\n';
}

function page(key, name) {
  const i = locales.indexOf(name);
  const t = copy[name];
  const a = t.actions;
  const bm = name === 'ms';
  const choice = (ms, en) => bm ? ms : en;
  const currency = new Intl.NumberFormat(bm ? 'ms-MY' : 'en-MY', { style:'currency', currency:'MYR', maximumFractionDigits:0, minimumFractionDigits:0 });
  const money = number => escape(currency.format(number));
  const monthName = (month, format = 'long') => new Intl.DateTimeFormat(bm ? 'ms-MY' : 'en-MY', { month:format, timeZone:'UTC' }).format(new Date(Date.UTC(site.year, month, 15)));
  const date = value => /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Intl.DateTimeFormat(bm ? 'ms-MY' : 'en-MY', { dateStyle:'medium', timeZone:'UTC' }).format(new Date(value + 'T00:00:00Z')) : value.replace('Dec', choice('Dis','Dec'));
  const init = initiatives.find(entry => entry[0] === key);
  const initNumber = initiatives.indexOf(init);
  const pillar = pillarSlugs.indexOf(key);
  const nameOf = k => t.nav[k] ?? (pillarSlugs.includes(k) ? pillars[pillarSlugs.indexOf(k)][i] : initiatives.find(entry => entry[0] === k)?.[3]);
  const title = nameOf(key);
  const path = pathFor(key, name);
  const alternate = Object.fromEntries(locales.map(lang => [lang, pathFor(key, lang)]));
  const description = key === 'home' ? t.description : init ? init[5 + i][0] + ' · ' + site.project : title + ' · ' + t.description;
  return layout({ path, t, name, title: key === 'home' ? site.name + ' | ' + site.project : title + ' | ' + site.project, description, alternate, canonical: path, noindex: !published || key === 'missing', mainClass: key === 'home' ? 'home' : '', body(api) {
    const { to, image, routeHref, related } = api;
    const sources = ids => ids.map(id => {
      const source = sourceMap.get(id);
      return '<a class="citation" href="' + routeHref('research') + '#source-' + id + '" aria-label="' + escape(a.source + ' ' + id + ' · ' + source.publisher) + '">[' + id + ']</a>';
    }).join(' ');
    const parentKeys = init ? ['manifesto',pillarSlugs[init[1]-1]] : pillar >= 0 ? ['manifesto'] : ['finance','governance','research'].includes(key) ? ['transparency'] : [];
    const trail = '<nav class="breadcrumbs" aria-label="' + escape(a.trail) + '"><ol>' + ['home',...parentKeys].map(k => '<li>' + to(k, nameOf(k)) + '</li>').join('') + '<li aria-current="page">' + escape(title) + '</li></ol></nav>';
    const hero = (sub, label = site.project) => '<div class="page-hero"><div class="shell">' + trail + '<p class="eyebrow">' + escape(label) + '</p><h1>' + escape(title) + '</h1>' + (sub ? '<p class="lede">' + escape(sub) + '</p>' : '') + '</div></div>';
    const wrap = (content, className = '') => '<div class="shell layout ' + className + '">' + content + '</div>';
    const option = (value, label) => '<option value="' + escape(value) + '">' + escape(label) + '</option>';
    const filters = (id, choices, label, searchId = '') => '<div class="filters" data-controls hidden>' + (searchId ? '<label for="' + searchId + '">' + escape(a.search) + '<input id="' + searchId + '" type="search" data-search></label>' : '') + '<label for="' + id + '">' + escape(label) + '<select id="' + id + '" data-filter>' + option('', a.any) + choices.map(([value, display]) => option(value, display)).join('') + '</select></label><p role="status" data-feedback data-label="' + escape(a.results) + '" data-empty="' + escape(a.noMatch) + '"></p></div>';
    const pillarList = () => '<ol class="pillar-list">' + pillars.map((data, index) => '<li data-enter><span class="folio">0' + (index + 1) + '</span><div><h3>' + to(pillarSlugs[index], data[i]) + '</h3><p>' + escape(data[2+i]) + '</p></div><span aria-hidden="true" class="arrow">↗</span></li>').join('') + '</ol>';
    const list = entries => '<ol class="initiative-list">' + entries.map(entry => '<li data-item="' + entry[1] + '" id="initiative-' + entry[0] + '"><span class="folio">' + pad(initiatives.indexOf(entry)+1) + '</span><div><h3>' + to(entry[0], entry[3]) + '</h3><p>' + escape(entry[5+i][0]) + '</p></div><span class="label">' + escape(t.types[entry[2]]) + '</span></li>').join('') + '</ol>';
    const timelinePreview = () => '<ol class="phase-cards">' + phases.map((phase, n) => {
      const start = months.findIndex(row => row[0] === n+1);
      const count = months.filter(row => row[0] === n+1).length;
      return '<li><span>' + escape(monthName(start,'short') + '–' + monthName(start + count - 1,'short')) + '</span><a href="' + routeHref('roadmap') + '#month-' + (start + 1) + '">' + escape(phase[i]) + '</a></li>';
    }).join('') + '</ol>';

    if (key === 'home') {
      const portrait = image('hero','eager');
      return '<section class="hero"><div class="shell hero-inner"><div class="hero-copy"><p class="eyebrow"><span></span>' + escape(a.caption) + '</p><h1>Gagasan<br>IHSAN <em>2027</em></h1><p class="hero-tagline">' + escape(t.tagline).replace('\n','<br>') + '</p><p class="signature">' + escape(site.name) + '<span>' + escape(t.role) + '</span></p><div class="buttons">' + to('manifesto',a.explore,'button primary') + to('about',a.about,'button secondary') + '</div></div><div class="hero-visual">' + (portrait || '<div class="hero-art" aria-hidden="true"><div class="art-mesh"></div><div class="art-mark">إحسان</div></div>') + '</div></div></section>' +
        '<div class="count-section"><dl class="shell counts" aria-label="' + escape(t.manifesto[0]) + '">' + [pillars.length, initiatives.length, phases.length, 1].map((n,index) => '<div><dt>' + escape(t.countLabels[index]) + '</dt><dd data-enter>' + pad(n) + '</dd></div>').join('') + '</dl></div>' +
        wrap('<section id="intro" class="section split"><div><p class="eyebrow">' + escape(t.nav.about) + '</p><h2>' + escape(t.home[0]) + '</h2></div><div class="story">' + paragraph(t.intro) + paragraph(t.opening) + related('about',a.about) + '</div></section>' +
        block('pillars',a.pillars,paragraph(t.home[3]) + pillarList()) +
        '<section id="issues" class="section feature"><p class="eyebrow">' + escape(t.nav.issues) + '</p><h2>' + escape(t.home[4]) + '</h2>' + paragraph(t.home[5]) + related('issues',t.nav.issues) + '</section>' +
        block('timeline',t.home[6],timelinePreview() + related('roadmap',t.nav.roadmap)) +
        block('transparency',t.home[7],'<div class="buttons">' + to('finance',t.nav.finance,'button light') + to('research',t.nav.research,'button light') + '</div>') +
        '<blockquote id="closing" class="closing">' + escape(t.home[8]) + '<cite>' + escape(site.name) + '</cite></blockquote>');
    }
    if (key === 'about') {
      const rows = [site.programme[name], choice('Kampus rujukan rintis · Bestari Jaya','Proposed pilot campus · Bestari Jaya'), site.faculty[name], site.candidateNumber ? choice('Nombor calon · ', 'Candidate number · ') + site.candidateNumber : '', site.electionSession].filter(Boolean);
      return hero(t.role) + wrap('<div class="split article-top"><div class="article">' + block('profile',t.home[0], t.about.map(paragraph).join('') + (site.optionalBio[name] ? paragraph(site.optionalBio[name]) : '')) + '</div><aside class="profile-panel">' + image('about') + '<h2>' + escape(site.name) + '</h2><ul>' + rows.map(row=>'<li>' + escape(row) + '</li>').join('') + '</ul></aside></div>' +
        (photos.activities.some((_, n) => imageFiles['activity-' + n]) ? block('activities',choice('Aktiviti','Activities'),'<div class="photo-grid">' + photos.activities.map((_, n)=>image('activity-' + n)).join('') + '</div>') : ''));
    }
    if (key === 'manifesto') {
      return hero(t.manifesto[1]) + wrap(block('pillars',a.pillars,paragraph(t.manifesto[2]) + pillarList()) + '<section class="section" id="initiatives" data-filter-group><h2>' + escape(a.initiatives) + '</h2>' + filters('pillar-filter',pillars.map((row,n) => [n+1,row[i]]),a.filter,'initiative-search') + list(initiatives) + '</section>');
    }
    if (pillar >= 0) {
      const current = pillars[pillar];
      return hero(current[2+i],choice('Teras ', 'Pillar ') + pad(pillar+1)) + wrap(block('scope',a.overview,paragraph(t.manifesto[2]) + (pillar === 0 ? image('mosque') : pillar === 1 ? image('campus') : '')) + block('initiatives',a.initiatives,list(initiatives.filter(row => row[1] === pillar+1))) + block('next',t.nav.roadmap,related('roadmap',t.nav.roadmap)));
    }
    if (init) {
      const data = init[5+i];
      const ids = ['why','baseline','method','timeline','cost','measurement','safeguards'];
      const elements = data.slice(1).map((content,n) => block(ids[n],t.headings[n],'<p>' + escape(content) + (n === 1 || n === 2 ? ' ' + sources(init[4]) : '') + '</p>'));
      const statusRecord = initiativeStatus[key];
      const status = statuses[statusRecord?.status ?? 'proposed'][i];
      const facts = '<aside class="side-rail"><dl><dt>' + escape(a.status) + '</dt><dd>' + escape(status) + '</dd><dt>' + escape(a.type) + '</dt><dd>' + escape(t.types[init[2]]) + '</dd></dl>' + (statusRecord?.note?.[name] ? paragraph(statusRecord.note[name]) : '') +
        '<nav aria-label="' + escape(a.overview) + '"><ol>' + ids.map((id,n) => '<li><a href="#' + id + '">' + escape(t.headings[n]) + '</a></li>').join('') + '</ol></nav></aside>';
      const adjacent = [[initiatives[initNumber-1],a.previous],[initiatives[initNumber+1],a.next]].map(([record,label]) => record ? '<div><span>' + escape(label) + '</span>' + to(record[0],record[3]) + '</div>' : '<div></div>').join('');
      return hero(data[0],a.initiatives + ' / ' + pad(initNumber+1)) + wrap('<div class="detail-grid"><article class="article">' + elements.join('') + block('sources',a.source,sources(init[4])) + (key === 'rezeki-subuh' ? related('finance',t.calculator[0]) : '') + (key === 'ikmu' ? related('issues',t.nav.issues) : '') + '</article>' + facts + '</div><nav class="adjacent" aria-label="' + escape(a.initiatives) + '">' + adjacent + '</nav>');
    }
    if (key === 'issues') {
      const citations = [[],[],['N3'],['N1','N2','U1','U2','U3','U4','U6','U7','U8'],[]];
      return hero(t.home[4]) + wrap('<div class="article long-form">' + t.issueSections.map(([h,p],n) => block('issue-'+(n+1),h,'<p>' + escape(p) + ' ' + sources(citations[n]) + '</p>', n === 1 ? 'note' : '')).join('') + related('ikmu',initiatives[10][3]) + '</div>');
    }
    if (key === 'roadmap') {
      const entries = months.map(([phase,numbers,ms,en],n) => {
        const details = bm ? ms : en;
        const links = numbers.map(num => to(initiatives[num-1][0], initiatives[num-1][3])).join('');
        return '<li id="month-' + (n+1) + '" data-item="' + phase + '"><details ' + (n===0 ? 'open' : '') + '><summary><span>' + escape(monthName(n)) + '</span><span class="label">' + escape(phases[phase-1][i]) + '</span></summary>' + paragraph(details[0]) + '<dl class="key-value">' + details.slice(1).map((value,index)=>'<div><dt>' + escape(t.roadmap[index+2]) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl><div class="short-links">' + links + '</div></details></li>';
      }).join('');
      return hero(t.roadmap[0]) + wrap(timelinePreview() + block('gates',t.roadmap[1],'<ol class="gate-list">' + t.roadmap[5].map(g => '<li>' + escape(g) + '</li>').join('') + '</ol>') +
        '<section id="months" class="section" data-filter-group><h2>' + escape(choice('Pelan bulanan','Monthly plan')) + '</h2>' + filters('phase-filter',phases.map((row,n)=>[n+1,row[i]]),a.phase) + '<ol class="timeline">' + entries + '</ol></section>');
    }
    if (key === 'transparency') {
      return hero(t.transparency[0]) + wrap('<div class="section"><p class="lede">' + escape(t.transparency[1]) + '</p><ul class="cards link-cards">' + ['finance','governance','research'].map(k => '<li><h2>' + to(k) + '</h2><p>' + escape(k === 'finance' ? t.finance[0] : k === 'governance' ? t.governance[1][1] : t.research[1]) + '</p></li>').join('') + '</ul></div>');
    }
    if (key === 'finance') {
      const f = t.finance;
      const c = t.calculator;
      const assumptions = ['quantity','price','sessions','months','reserve'];
      const results = ['perSession','monthly','operating','reserve','total'];
      const form = '<form id="rezeki-calculator" hidden novalidate aria-describedby="calculator-help"><p id="calculator-help">' + escape(c[15]) + '</p><div class="inputs">' + assumptions.map((field,n) => '<label for="calc-' + field + '">' + escape(c[n+2]) + ' <small>(0–' + rules[field].max + ')</small><input id="calc-' + field + '" name="' + field + '" inputmode="' + (rules[field].decimals ? 'decimal' : 'numeric') + '" value="' + calculatorDefaults[field] + '" required></label>').join('') + '</div><div class="buttons"><button class="button solid" type="submit">' + escape(c[7]) + '</button><button class="button light" type="reset">' + escape(c[8]) + '</button></div><p class="error" role="alert" data-calculator-error hidden>' + escape(c[14]) + '</p><dl class="calculator-results" data-calculator-result aria-live="polite" aria-atomic="true">' + results.map((result,n) => '<div><dt>' + escape(c[9+n]) + '</dt><dd data-output="' + result + '"></dd></div>').join('') + '</dl></form>';
      const labels = Object.fromEntries(['recurring','once','mixed'].map((type,index)=>[type,f[8+index]]));
      const budget = table(f[6],[a.initiatives,f[7],...months.map((_,n)=>monthName(n,'short')),a.total],
        [...costRows.map(([num,type,costs])=>[to(initiatives[num-1][0],initiatives[num-1][3]),escape(labels[type]),...costs.map(money),money(sum(costs))]), [escape(a.total),'',...monthsTotal.map(money),money(annual)]]);
      const scenario = table(f[11],[f[12],f[13],f[14]],[4,8,20,30].map(n=>[String(n),money(n*120),money(n*120+nonBreakfastMonthly)]));
      const chart = '<div class="cost-chart" aria-hidden="true">' + monthsTotal.map((total,n) => '<div><label>' + escape(monthName(n,'short')) + '</label><meter min="0" max="' + Math.max(...monthsTotal, 1) + '" value="' + total + '"></meter><span>' + money(total) + '</span></div>').join('') + '</div>';
      return hero(f[0]) + wrap('<dl class="budget-totals">' + totals.map((value,n) => '<div><dt>' + escape(f[n+1]) + '</dt><dd>' + money(value) + '</dd></div>').join('') + '</dl>' +
        block('budget',f[6],chart + budget + paragraph(f[16])) +
        block('scenarios',f[11],scenario + paragraph(f[15])) +
        block('calculator',c[0],paragraph(c[1]) + form + '<noscript>' + paragraph(c[16]) + '</noscript>','calculator-panel') +
        block('cash',f[17],paragraph(f[18]) + paragraph(f[19]) + sources(['U3','U4','U6','N1','N2'])));
    }
    if (key === 'governance') {
      const proposed = statuses.proposed[i];
      const metrics = table(choice('Kad ukuran inisiatif','Initiative measurement cards'),[a.initiatives,a.status,choice('Garis dasar / nilai sebenar','Baseline / actual'),choice('Sasaran dan kaedah','Target and method')],
        initiatives.map(row => [to(row[0],row[3]),escape(statuses[initiativeStatus[row[0]]?.status ?? 'proposed'][i] || proposed),escape(choice('Belum diukur','Not yet measured')),escape(row[5+i][6])]));
      return hero(choice('Rekod yang boleh diperiksa sepanjang penggal', 'Records that can be checked throughout the term')) + wrap('<div class="article long-form">' + t.governance.map(([h,p],n) => block('governance-'+(n+1),h,paragraph(p))).join('') + '</div>' + block('kpi',t.nav.governance,metrics) +
        block('status',a.status,'<ul class="short-links">' + Object.values(statuses).map(status=>'<li class="label">' + escape(status[i]) + '</li>').join('') + '</ul><p class="fine">' + escape(site.version + ' · ' + a.checked + ' ' + date(site.updated)) + '</p>'));
    }
    if (key === 'research') {
      const evidenceList = '<dl class="evidence-key">' + Object.entries(t.evidence).map(([grade,label])=>'<div><dt>' + grade + '</dt><dd>' + escape(label) + '</dd></div>').join('') + '</dl>';
      const entries = research.map(source => {
        const use = initiatives.filter(row=>row[4].includes(source.id)).map(row=>to(row[0],row[3])).join('');
        const display = source.verification === 'verified' ? '<a href="' + escape(source.url) + '">' + escape(source.title) + ' <span aria-hidden="true">↗</span></a>' : escape(source.title);
        return '<li class="research-item" id="source-' + source.id + '" data-item="' + source.grade + '"><div class="folio">' + source.id + '</div><article><p class="fine">' + escape(source.publisher + ' · ' + (source.date ? date(source.date) : t.research[4])) + '</p><h3>' + display + '</h3>' +
          '<p>' + escape(source[name]) + '</p><p class="fine">' + escape(t.evidence[source.grade] + ' · ' + a.checked + ' ' + date(site.updated)) + (source.verification==='limited' ? ' · ' + escape(t.research[3]) : '') + '</p>' + (use ? '<div class="short-links" aria-label="' + escape(t.research[5]) + '">' + use + '</div>' : '') + '</article></li>';
      }).join('');
      return hero(t.research[0]) + wrap(block('scope',t.research[2],paragraph(t.research[1]) + evidenceList + paragraph(t.research[6])) +
        '<section id="directory" class="section" data-filter-group><h2>' + escape(choice('Daftar sumber','Evidence directory')) + '</h2>' + filters('evidence-filter',Object.entries(t.evidence).filter(([grade])=>grade!=='D'),a.filter,'evidence-search') + '<ol class="research-list">' + entries + '</ol></section>');
    }
    if (key === 'faq') {
      return hero('') + wrap('<section id="questions" class="section accordion" aria-label="' + escape(title) + '">' + t.faq.map(([q,p],n) => '<details name="faq" id="question-' + (n+1) + '"><summary>' + escape(q) + '</summary><p>' + escape(p) + (n===7 ? ' ' + sources(['N3']) : n===6 ? ' ' + sources(['N4']) : n===10 ? ' ' + sources(['U7']) : '') + '</p></details>').join('') + '</section>');
    }
    if (key === 'connect') {
      return hero('') + wrap('<ul class="section">' + contacts.map(contact=>'<li><a href="' + escape(contact.url) + '">' + escape(contact.label[name]) + '</a></li>').join('') + '</ul>');
    }
    return hero(t.missing) + wrap('<div class="section buttons">' + to('home', t.nav.home, 'button solid') + api.lang + '</div>');
  }});
}

async function emit(path, contents) {
  const target = resolve(output, path);
  await mkdir(dirname(target), { recursive:true });
  await writeFile(target,contents);
}

await mkdir(output, { recursive:true });
await mkdir(resolve(output,'assets'), { recursive:true });
for (const file of ['icon.png','social-cover.png']) {
  await cp(resolve(project,'public','assets',file),resolve(output,'assets',file));
}
await emit(stylesheetPath,stylesheet);
await emit(scriptPath,appScript.replace('./calculator.mjs','./' + calculationFile));
await emit('assets/' + calculationFile,calculation);
for (const spec of Object.values(imageFiles)) {
  const destination = resolve(output,spec.path);
  await mkdir(dirname(destination), { recursive:true });
  await cp(resolve(project,'public',spec.path),destination);
}
for (const name of locales) {
  for (const key of Object.keys(routes)) await emit(pathFor(key,name) + 'index.html',page(key,name));
}
const home = { ms:'ms/',en:'en/' };
const entry = (broken = false) => layout({
  path: '', t:copy.ms, name:'ms', title:broken ? copy.ms.nav.missing + ' | ' + site.project : site.name + ' | ' + site.project,
  description: copy.ms.description, alternate:home, canonical:broken ? '404.html' : '', noindex:broken || !published, chrome:false, root:!broken,
  mainClass:'entry', body: ({ lang }) => '<div class="entry-inner"><p class="eyebrow">' + escape(site.name) + '</p><h1>' + escape(broken ? 'Halaman tidak ditemui' : site.project) + '</h1><p>' + escape(broken ? copy.ms.missing : copy.ms.rootChoice) + '</p><p lang="en">' + escape(broken ? copy.en.missing : copy.en.rootChoice) + '</p>' + (broken
    ? '<nav class="language" aria-label="Bahasa laman · Site language"><a href="' + escape(new URL('ms/',siteURL).pathname) + '" lang="ms-MY">BM</a><a href="' + escape(new URL('en/',siteURL).pathname) + '" lang="en">EN</a></nav>'
    : lang) + '</div>',
});
await emit('index.html',entry());
const fallback = entry(true).replaceAll('href="assets/','href="' + escape(siteURL.pathname) + 'assets/').replaceAll('src="assets/','src="' + escape(siteURL.pathname) + 'assets/');
await emit('404.html',fallback);
await emit('.nojekyll','');
const sitemap = Object.keys(routes).filter(key=>key!=='missing').flatMap(key => locales.map(locale => '<url><loc>' + escape(new URL(pathFor(key,locale),siteURL).href) + '</loc></url>'));
await emit('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + escape(siteURL.href) + '</loc></url>' + sitemap.join('') + '</urlset>\n');
await emit('robots.txt','User-agent: *\n' + (published ? 'Allow: /\n' : 'Disallow: /\n') + 'Sitemap: ' + siteURL.href + 'sitemap.xml\n');
console.log('Built ' + (2 * Object.keys(routes).length + 2) + ' HTML pages.');
