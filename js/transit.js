// 카드가 날아가 체험 무대가 된다. 모든 모습이 p(0 카드, 1 무대) 하나로 정해져
// 도중에 뒤로 가도 그 자리에서 온 길을 되짚어 돌아간다
import { $, Spring, calm, make } from './motion.js';

const TOP = 84;                       // 위 띠 아래 여백(css의 scroll-padding-top과 같다)
const SWAP = 0.24;                    // 막이 화면을 다 가린 이 순간에 쪽을 옮긴다
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, p) => a + (b - a) * p;
let flight = null;
let held = 'auto';
let tapped = -1e4;                    // 쪽 안 링크를 누른 때. 그때의 popstate는 뒤로 가기가 아니다

const demoOf = (id) => document.getElementById(`demo-${id}`);

// 무대의 가운데와 크기. 쪽을 옮기기 전에는 옮긴 뒤의 자리를 미리 셈한다
function goal({ demo, stage, there }) {
  const box = demo.getBoundingClientRect();
  const top = there ? box.top : TOP;
  return { x: box.left + stage.offsetLeft - demo.offsetLeft + stage.offsetWidth / 2, y: top + stage.offsetTop - demo.offsetTop + stage.offsetHeight / 2, w: stage.offsetWidth, h: stage.offsetHeight };
}

function swap(f, there) {
  f.there = there;
  if (there) scrollTo({ top: scrollY + f.demo.getBoundingClientRect().top - TOP, behavior: 'instant' });
  else scrollTo({ top: 0, behavior: 'instant' });
}

function draw(f, p) {
  if (f.there !== p > SWAP) swap(f, p > SWAP);
  const to = goal(f);
  const { card, fly, veil, stage } = f;
  const x = mix(card.x, to.x, p);
  const y = mix(card.y, to.y, p) - Math.sin(clamp(p) * Math.PI) * 26;
  const grow = mix(1, Math.min(2.2, to.h / card.h), p);
  veil.style.opacity = p < SWAP ? clamp(p / (SWAP - 0.04)) : clamp(1 - (p - SWAP - 0.04) / 0.3);
  fly.style.opacity = clamp((0.86 - p) / 0.3);
  fly.style.transform = `translate3d(${(x - card.w / 2).toFixed(2)}px, ${(y - card.h / 2).toFixed(2)}px, 0) rotate(${(card.angle * (1 - p)).toFixed(4)}rad) scale(${grow.toFixed(4)})`;
  stage.style.opacity = clamp((p - 0.42) / 0.3);
  stage.style.transform = `translate3d(${(x - to.x).toFixed(2)}px, ${(y - to.y).toFixed(2)}px, 0) scale(${mix(card.w / to.w, 1, p).toFixed(4)})`;
}

function land(f) {
  const home = f.path.target === 0;
  f.fly.remove();
  f.veil.remove();
  f.stage.style.opacity = f.stage.style.transform = f.stage.style.willChange = '';
  f.face.style.visibility = '';
  if (flight === f) flight = home ? null : { ...f, done: true };
  if (home) f.link.focus({ preventScroll: true });
  else readFrom(f.demo);
}

// 글쇠와 화면 낭독기도 옮겨 간 체험에서 이어 간다
function readFrom(demo) { const title = $('h2', demo); title.tabIndex = -1; title.focus({ preventScroll: true }); }

function takeOff(id, link, p) {
  const demo = demoOf(id);
  const face = $('.card__face', link);
  const box = face.getBoundingClientRect();
  const card = { x: box.x + box.width / 2, y: box.y + box.height / 2, w: face.offsetWidth, h: face.offsetHeight, angle: parseFloat(link.style.transform.slice(7)) || 0 };
  const fly = make('div', `fly ${link.className}`);
  fly.append(face.cloneNode(true));
  fly.style.width = `${card.w}px`;
  const f = { id, link, demo, face, card, fly, veil: make('div', 'veil'), stage: $('.stage', demo), there: p > SWAP };
  document.body.append(f.veil, fly);
  face.style.visibility = 'hidden';
  f.stage.style.willChange = 'transform, opacity';
  f.path = new Spring(p, (v) => { draw(f, v); if (!f.path.running && Math.abs(v - f.path.target) < 0.001) land(f); }, { duration: 0.56 });
  return f;
}

export function openDemo(id, link) {
  history.scrollRestoration = 'manual';      // 브라우저가 알아서 자리를 되돌리면 비행과 겹친다
  history.pushState({ demo: id }, '', `#demo-${id}`);
  if (calm.matches) { demoOf(id).scrollIntoView({ behavior: 'instant' }); readFrom(demoOf(id)); return; }
  if (flight && !flight.done) land(flight);
  flight = takeOff(id, link, 0);
  flight.path.to(1);
}

function goBack() {
  const f = flight;
  if (history.scrollRestoration !== 'manual' || performance.now() - tapped < 400) return;
  if (location.hash) { document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); return; }
  if (!f) { scrollTo({ top: 0, behavior: 'instant' }); return; }
  if (!f.done) { f.path.to(0); return; }
  const box = f.stage.getBoundingClientRect();
  flight = null;
  if (calm.matches || box.bottom < TOP || box.top > innerHeight) { scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); return; }
  // 카드는 첫 화면에서 보이던 그 자리로 돌아간다
  flight = Object.assign(takeOff(f.id, f.link, 1), { card: f.card });
  flight.path.to(0);
}

export function watchBack() {
  addEventListener('popstate', goBack);
  // 새로 고침하면 읽던 자리로 돌아오게 브라우저에 돌려준다
  addEventListener('pagehide', () => { held = history.scrollRestoration; history.scrollRestoration = 'auto'; });
  addEventListener('pageshow', (e) => { if (e.persisted) history.scrollRestoration = held; });
  addEventListener('click', (e) => { if (e.target.closest?.('a[href^="#"]:not(.card)')) tapped = performance.now(); }, true);
}
