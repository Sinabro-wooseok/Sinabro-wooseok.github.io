import { $, Spring, calm } from './motion.js';
import { EN, SAY } from './words.js';
import { startLetters, writeName } from './letters.js';
import { Wheel } from './wheel.js';
import { openDemo, watchBack } from './transit.js';
import { race } from './race.js';
import { nights } from './nights.js';
import { wall } from './wall.js';
import { gate } from './gate.js';
import { ferry } from './ferry.js';
import { ink } from './ink.js';
import { odometer, results, rules, skills } from './lists.js';
import { career } from './career.js';

const words = [...document.querySelectorAll('[data-i]')];
const KO = Object.fromEntries(words.map((n) => [n.dataset.i, n.textContent]));
const name = $('#hero-name');
const wheel = new Wheel($('#wheel'), openDemo);
const parts = [race($('#demo-race')), nights(), wall(), gate(), ferry(), ink(), odometer(), results(), rules(), skills(), career()];

function savedLang() {
  const asked = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang');
  if (asked === 'ko' || asked === 'en') return asked;
  return navigator.language?.startsWith('ko') ? 'ko' : 'en';
}

function speak(lang) {
  const say = SAY[lang];
  const book = lang === 'en' ? EN : KO;
  document.documentElement.lang = lang;
  document.title = say.title;
  words.forEach((n) => { n.textContent = book[n.dataset.i]; });
  document.querySelectorAll('[data-alt]').forEach((n) => { n.alt = say[n.dataset.alt]; });
  document.querySelectorAll('[data-en]').forEach((n) => { n.dataset.ko ||= n.getAttribute('src'); n.src = n.dataset[lang]; });
  document.querySelectorAll('[data-pdf]').forEach((n) => { n.href = `assets/Wooseok_Lee_Resume_${(lang === 'en' ? n.dataset.pdfEn : n.dataset.pdf).toUpperCase()}.pdf`; });
  document.querySelectorAll('[data-label]').forEach((n) => n.setAttribute('aria-label', say[n.dataset.label]));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('#wheel').setAttribute('aria-label', say.wheel);
  $('#prev').setAttribute('aria-label', say.prev);
  $('#next').setAttribute('aria-label', say.next);
  $('#hop').setAttribute('aria-label', say.hop);
  writeName(name, book.name);
  wheel.speak(lang);
  parts.forEach((part) => part(lang, say));
}

function chooseLang(lang) {
  localStorage.setItem('lang', lang);
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) { url.searchParams.set('lang', lang); history.replaceState(history.state, '', url); }
  speak(lang);
}

// 연락 칸의 승객: 누를 때마다 뛰고, 뛰는 도중에 눌러도 그 자리에서 다시 뛴다
function startHop() {
  const guest = $('#hop img');
  const jump = new Spring(0, (y) => { guest.style.transform = `translate3d(0, ${(-Math.max(0, y)).toFixed(1)}px, 0) scale(${(1 - Math.min(0, y) * -0.004).toFixed(3)}, ${(1 + Math.min(0, y) * 0.008).toFixed(3)})`; }, { duration: 0.62, bounce: 0.35 });
  $('#hop').addEventListener('click', () => jump.to(0, jump.velocity + 900));
}

function startCopy() {
  const button = $('#copy');
  let timer = 0;
  button.addEventListener('click', async () => {
    const say = SAY[document.documentElement.lang];
    try { await navigator.clipboard.writeText('woosuk547@naver.com'); } catch { location.href = 'mailto:woosuk547@naver.com'; return; }
    button.textContent = say.copied;
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = SAY[document.documentElement.lang].copy; }, 1800);
  });
}

document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => chooseLang(b.dataset.lang)));
$('#prev').addEventListener('click', () => wheel.step(-1));
$('#next').addEventListener('click', () => wheel.step(1));
// 휴대폰은 주소창이 접힐 때마다 높이가 바뀌므로 너비가 달라질 때만 다시 잰다
let wide = innerWidth;
addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; wheel.measure(); } });
speak(savedLang());
startLetters(name);
startHop();
startCopy();
watchBack();
if (!calm.matches) wheel.fan.to(1);
// 카드에서 바로 넘어와도 그림이 비지 않게 여유가 날 때 미리 받는다
addEventListener('load', () => setTimeout(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }), 1200));
