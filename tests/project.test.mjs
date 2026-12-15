import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile, mkdtemp, rm, stat } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { calculate } from '../public/assets/calculator.mjs';
import { copy } from '../content/copy.mjs';
import { initiatives } from '../content/initiatives.mjs';
import { research } from '../content/research.mjs';
import { site, costRows, reservePercent, calculatorDefaults, pillars, months, initiativeStatus, statuses } from '../content/site.mjs';

test('default, daily, zero, decimal and upper-bound calculator behavior', () => {
  assert.deepEqual(calculate(calculatorDefaults), {
    perSession:12000, monthly:48000, operating:576000, reserve:57600, total:633600, errors:[],
  });
  assert.equal(calculate({...calculatorDefaults,sessions:30}).monthly,360000);
  assert.equal(calculate({...calculatorDefaults,quantity:0}).total,0);
  assert.equal(calculate({quantity:3,price:'1,25',sessions:1,months:1,reserve:'10.50'}).total,414);
  assert.deepEqual(calculate({quantity:10000,price:1000,sessions:31,months:12,reserve:100}).errors,[]);
});

test('calculator rejects blank, negative, fractional integers and malformed/out-of-range values', () => {
  const examples = { quantity:['',-1,1.2,10001], price:['',-1,'1e2','0.123',Infinity,1001], sessions:['',32,1.1], months:['',13], reserve:['',101,'10.001'] };
  for (const [key, values] of Object.entries(examples)) {
    for (const value of values) assert.deepEqual(calculate({...calculatorDefaults,[key]:value}).errors,[key],key + ' ' + value);
  }
});

test('financial schedule reconciles with the approved simulation', () => {
  const monthly = months.map((_,n)=>costRows.reduce((total,row)=>total+row[2][n],0));
  assert.deepEqual(monthly,[0,200,1030,930,1010,1010,1490,1490,1490,1490,1490,1490]);
  const total = monthly.reduce((a,b)=>a+b,0);
  assert.equal(total,13120);
  assert.equal(total*reservePercent/100,1312);
  assert.equal(total*(100+reservePercent)/100,14432);
  assert.equal(1490*2*(100+reservePercent)/100,3278);
});

test('locale keys, pillar totals, initiative sections, evidence, roadmap and status schema', () => {
  function structure(ms,en) {
    if (typeof ms === 'string') {
      assert.equal(typeof en,'string');
      assert.ok(ms.trim() && en.trim());
      return;
    }
    assert.deepEqual(Object.keys(ms),Object.keys(en));
    for (const key of Object.keys(ms)) structure(ms[key],en[key]);
  }
  structure(copy.ms,copy.en);
  assert.equal(pillars.length,3);
  assert.equal(initiatives.length,12);
  assert.deepEqual([1,2,3].map(n=>initiatives.filter(entry=>entry[1]===n).length),[3,5,4]);
  assert.equal(new Set(initiatives.map(entry=>entry[0])).size,12);
  assert.equal(new Set(research.map(source=>source.id)).size,29);
  for (const [slug, ,kind, ,ids,ms,en] of initiatives) {
    assert.ok(copy.ms.types[kind] && copy.en.types[kind],slug);
    assert.equal(ms.length,8);
    structure(ms,en);
    for (const id of ids) assert.ok(research.some(source=>source.id===id),id);
  }
  for (const [slug,record] of Object.entries(initiativeStatus)) {
    assert.ok(initiatives.some(row=>row[0]===slug),slug);
    assert.ok(statuses[record.status] && record.note?.ms && record.note?.en && record.date,slug);
  }
  assert.deepEqual([1,2,3,4].map(n=>months.filter(entry=>entry[0]===n).length),[2,3,4,3]);
  for (const [,numbers,ms,en] of months) {
    structure(ms,en);
    assert.ok(numbers.every(n=>n>=1&&n<=12));
  }
});

async function walk(folder) {
  const entries = await readdir(folder,{withFileTypes:true});
  const result = [];
  for (const entry of entries) {
    const path = join(folder,entry.name);
    if (entry.isDirectory()) result.push(...await walk(path));
    else result.push(path);
  }
  return result;
}
const hasConnect = site.contact.some(entry => entry.label?.ms && entry.label?.en && /^(https:\/\/|mailto:)/.test(entry.url));
for (const base of ['https://qa.example/gagasan-ihsan-2027/', 'https://qa.example/']) {
  test('production route integrity at ' + base, async () => {
    const dist = await mkdtemp(join(tmpdir(),'ihsan-qa-'));
    try {
      const built = spawnSync(process.execPath,['scripts/build.mjs'], {
        env:{ ...process.env,IHSAN_DIST:dist,IHSAN_SITE_URL:base,IHSAN_PUBLICATION:'approved',IHSAN_SKIP_PHOTOS:'1' },encoding:'utf8',
      });
      assert.equal(built.status,0,built.stderr);
      const files = await walk(dist);
      const pages = files.filter(path=>path.endsWith('.html'));
      assert.equal(pages.length,hasConnect ? 56 : 54);
      const cache = new Map();
      for (const path of pages) cache.set(path, await readFile(path,'utf8'));
      for (const [path,html] of cache.entries()) {
        const route = path.slice(dist.length+1).split(sep).join('/').replace(/index\.html$/,'');
        const origin = new URL(route,base);
        assert.equal((html.match(/<main\b/g)||[]).length,1,path);
        assert.equal((html.match(/<h1\b/g)||[]).length,1,path);
        assert.ok(!/<img[^>]+src="[^"]*images\//.test(html),path);
        assert.ok(!/\[OPTIONAL\]|\[ISI NOMBOR|\bundefined\b|\bNaN\b|@example\.com/i.test(html),route);
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
        assert.equal(ids.length,new Set(ids).size,route);
        for (const link of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
          const value = link[1].replaceAll('&amp;','&');
          const url = new URL(value,origin);
          if (url.origin !== origin.origin) continue;
          assert.ok(url.href.startsWith(base),route + ' -> ' + url);
          const pathFromBase = url.pathname.slice(new URL(base).pathname.length);
          const target = resolve(dist,pathFromBase + (url.pathname.endsWith('/') ? 'index.html' : ''));
          assert.ok((await stat(target)).isFile(),route + ' -> ' + url);
          if (url.hash) assert.ok(cache.get(target)?.includes('id="' + url.hash.slice(1) + '"'),route + ' -> ' + url);
        }
        if (/^(?:ms|en)\//.test(route)) {
          const locale = route.startsWith('ms/') ? 'ms' : 'en';
          const other = locale === 'ms' ? 'en' : 'ms';
          assert.match(html,new RegExp('^<!doctype html><html lang="' + copy[locale].locale + '"'));
          const partner = html.match(new RegExp('<link rel="alternate" hreflang="' + copy[other].locale + '" href="([^"]+)"'))[1];
          const partnerPath = resolve(dist,new URL(partner).pathname.slice(new URL(base).pathname.length) + 'index.html');
          const otherHTML = cache.get(partnerPath);
          assert.ok(otherHTML?.includes('hreflang="' + copy[locale].locale + '" href="' + origin.href + '"'),route);
          assert.deepEqual([...otherHTML.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),ids,route);
        }
      }
      const sitemap = await readFile(resolve(dist,'sitemap.xml'),'utf8');
      assert.equal([...sitemap.matchAll(/<loc>/g)].length,hasConnect ? 53 : 51);
    } finally {
      await rm(dist,{recursive:true,force:true});
    }
  });
}
