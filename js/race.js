// 옛 조회와 새 조회를 실제 걸린 시간 그대로 나란히 돌린다
import { $, make, tick } from './motion.js';

const CASES = [
  { ko: '후기 요청 대상', en: 'Review targets', time: [40.7, 1.1] },
  { ko: '광고 대시보드', en: 'Ads dashboard', time: [17, 0.07] },
  { ko: '법적 고지 목록', en: 'Legal pages', time: [5.4, 0.39] },
  { ko: '빈 날짜 확인', en: 'Free dates', time: [0.168, 0.018] },
];
const ROWS = 6;
const digits = (limit) => (limit < 1 ? 3 : 1);

export function race(root) {
  const tabs = $('#race-tabs');
  const lanes = [0, 1].map(() => buildLane());
  const pill = $('#pill');
  let say = null;
  let lang = 'ko';
  let now = 0;
  let stop = null;
  let hideAt = 0;

  $('#race-lanes').append(...lanes.map((l) => l.node));
  tabs.append(...CASES.map((_, i) => {
    const button = make('button');
    button.type = 'button';
    button.addEventListener('click', () => { now = i; rest(); });
    return button;
  }));
  const button = $('#race-run');
  button.addEventListener('click', run);
  new IntersectionObserver(([entry]) => pill.classList.toggle('is-near', entry.isIntersecting), { rootMargin: '-15%' }).observe(root);

  // 돌리기 전에도 두 숫자가 다 보인다
  function rest() {
    stop?.();
    stop = null;
    button.disabled = false;
    pill.classList.remove('is-on');
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === now));
    CASES[now].time.forEach((limit, i) => paint(lanes[i], limit, limit));
    $('#race-say').textContent = '';
  }

  function paint(lane, elapsed, limit) {
    const shown = Math.min(elapsed, limit);
    const text = shown.toFixed(digits(limit));
    if (lane.text !== text) { lane.text = text; lane.time.textContent = text; }
    lane.bar.style.transform = `scaleX(${(shown / limit).toFixed(4)})`;
    lane.node.classList.toggle('is-done', elapsed >= limit);
  }

  function run() {
    button.disabled = true;
    const { time } = CASES[now];
    const start = performance.now();
    lanes.forEach((l) => l.node.classList.remove('is-done'));
    $('#race-say').textContent = '';
    pill.classList.add('is-on');
    let told = false;
    stop = tick(() => {
      const elapsed = (performance.now() - start) / 1000;
      time.forEach((limit, i) => paint(lanes[i], elapsed, limit));
      if (!told && elapsed >= time[1] && time[0] > 2) { told = true; $('#race-say').textContent = say.waiting; }
      if (elapsed < time[0]) { tell(say.pill(elapsed.toFixed(1))); return true; }
      finish(time);
      return false;
    });
  }

  function tell(text) { const box = $('#pill-text'); if (box.textContent !== text) box.textContent = text; }

  function finish([slow, fast]) {
    stop = null;
    button.disabled = false;
    tell(say.pillDone(slow));
    $('#race-say').textContent = say.faster(Math.round(slow / fast));
    clearTimeout(hideAt);
    hideAt = setTimeout(() => { if (!stop) pill.classList.remove('is-on'); }, 4000);
  }

  return (nextLang, words) => {
    lang = nextLang;
    say = words;
    [...tabs.children].forEach((b, i) => { b.textContent = CASES[i][lang]; });
    lanes.forEach((l, i) => { l.name.textContent = i ? say.after : say.before; l.unit.textContent = say.sec; });
    if (!stop) rest(); else if ($('#race-say').textContent) $('#race-say').textContent = say.waiting;
  };
}

function buildLane() {
  const node = make('div', 'lane', `<p class="lane__name"></p><p class="lane__time"><b></b><span></span></p><div class="lane__track"><i></i></div><div class="lane__rows">${'<i><s></s><s></s></i>'.repeat(ROWS)}</div>`);
  return { node, name: $('.lane__name', node), time: $('b', node), unit: $('.lane__time span', node), bar: $('.lane__track i', node), text: '' };
}
