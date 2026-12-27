// 경력 막대와 연도 손잡이. 손잡이를 끌면 그 달에 하던 일이 짚인다
import { $, Spring, make } from './motion.js';
import { JOBS } from './facts.js';

const FROM = 2017;
const TO = 2027;
const MONTHS = (TO - FROM) * 12;
const share = (year) => (year - FROM) / (TO - FROM);

export function career() {
  const host = $('#career');
  host.innerHTML = `<div class="career__top"><p class="career__now" aria-live="polite"><b></b><span></span></p>
    <div class="career__rail"><input type="range" min="2" max="${MONTHS - 1}" value="${MONTHS - 1}" step="1"><div class="career__years" aria-hidden="true">${Array.from({ length: TO - FROM }, (_, i) => `<i>${String(FROM + i).slice(2)}</i>`).join('')}</div></div></div>
    <div class="career__line" aria-hidden="true"><i></i></div><ol class="career__jobs"></ol>`;
  const range = $('input', host);
  const mark = $('.career__line i', host);
  const rail = $('.career__line', host);
  let say = null;
  let lang = 'ko';
  let width = 0;

  const rows = JOBS.map((job) => {
    const node = make('li', `job${job.side ? ' job--side' : ''}`, '<div class="job__who"><h3></h3><p></p></div><div class="job__what"><div class="job__track"><i></i></div><p></p></div>');
    const bar = $('.job__track i', node);
    bar.style.left = `${share(job.from) * 100}%`;
    bar.style.width = `${(share(job.to) - share(job.from)) * 100}%`;
    return { node, job };
  });
  $('.career__jobs', host).append(...rows.map((r) => r.node));

  const line = new Spring(1, (v) => { mark.style.transform = `translate3d(${(v * width).toFixed(1)}px, 0, 0)`; }, { duration: 0.28 });
  new ResizeObserver(() => { width = rail.clientWidth; line.draw(line.value); }).observe(rail);

  function point() {
    const month = Number(range.value);
    const at = FROM + month / 12 + 1 / 24;
    const busy = rows.filter(({ job }) => at >= job.from && at < job.to);
    rows.forEach((r) => r.node.classList.toggle('is-now', busy.includes(r)));
    line.to((month + 0.5) / MONTHS);
    const when = say.year(FROM + Math.floor(month / 12), (month % 12) + 1);
    $('.career__now b', host).textContent = when;
    $('.career__now span', host).textContent = busy.map(({ job }) => job[lang][0]).join(', ');
    range.setAttribute('aria-valuetext', when);
  }
  range.addEventListener('input', point);

  return (nextLang, words) => {
    lang = nextLang;
    say = words;
    range.setAttribute('aria-label', say.pickYear);
    rows.forEach(({ node, job }) => {
      const [who, title, when, what] = job[lang];
      $('h3', node).innerHTML = job.url ? `<a class="link" href="${job.url}" target="_blank" rel="noopener">${who}</a>` : who;
      $('.job__who p', node).innerHTML = `${title}<br>${when}`;
      $('.job__what p', node).textContent = what;
    });
    point();
  };
}
