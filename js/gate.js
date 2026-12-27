// 에이전트가 보낸 일이 차단봉 앞에서 사람을 기다린다
import { $, Spring, make } from './motion.js';

const TASKS = [
  { risky: true, ko: '환불 보내기', en: 'Send a refund' },
  { risky: true, ko: '손님에게 문자', en: 'Text a guest' },
  { risky: true, ko: '옛 기록 삭제', en: 'Delete records' },
  { risky: false, ko: '오타 고치기', en: 'Fix a typo' },
];
const UP = 70;

export function gate() {
  const tabs = $('#gate-tasks');
  const ticket = $('#gate-ticket');
  const arm = $('#gate-arm');
  const [yes, no] = [$('#gate-yes'), $('#gate-no')];
  const road = $('.gate__road');
  let lang = 'ko';
  let say = null;
  let now = null;
  let waiting = false;
  let width = 0;
  let line = '';
  let rest = 0;

  const place = (v) => { ticket.style.transform = `translate3d(${(v * width).toFixed(1)}px, 0, 0)`; };
  const car = new Spring(0, place, { duration: 0.7 });
  const pole = new Spring(0, (deg) => { arm.style.transform = `rotate(${deg.toFixed(2)}deg)`; }, { duration: 0.5, bounce: 0.22 });
  new ResizeObserver(() => { width = road.clientWidth - ticket.offsetWidth; if (waiting) car.set(halt()); else place(car.value); }).observe(road);

  tabs.append(...TASKS.map((task) => {
    const button = make('button');
    button.type = 'button';
    button.addEventListener('click', () => send(task));
    return button;
  }));

  // 표가 봉 끝 바로 앞에 서는 자리
  const halt = () => Math.max(0, arm.offsetLeft - 14 - ticket.offsetWidth) / width;
  const tell = (key) => { line = key; $('#gate-say').textContent = say[key]; };
  const wait = (on) => { waiting = on; yes.disabled = no.disabled = !on; arm.classList.toggle('is-ready', on); };

  function send(task) {
    now = task;
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', TASKS[i] === task));
    ticket.textContent = task[lang];
    ticket.classList.add('is-on');
    ticket.classList.remove('is-done');
    width = road.clientWidth - ticket.offsetWidth;
    car.set(0);
    rest = 0;
    pole.to(rest);
    wait(task.risky);
    if (task.risky) { car.to(halt()); tell('sent'); } else pass('free');
  }

  function pass(key) {
    wait(false);
    ticket.classList.add('is-done');
    tell(key);
    pole.to(UP);
    car.to(1);
    // 폭이 좁아 표가 기둥을 다 못 지나면 글을 가리지 않게 봉을 든 채로 둔다
    rest = width > arm.offsetLeft + arm.offsetWidth + 20 ? 0 : UP;
    const mine = now;
    setTimeout(() => { if (mine === now && !waiting) pole.to(rest); }, 1100);
  }

  yes.addEventListener('click', () => pass('passed'));
  no.addEventListener('click', () => { wait(false); tell('back'); pole.to(0); car.to(0); });
  holdArm(arm, pole, () => waiting, () => pass('passed'), () => rest);

  return (nextLang, words) => {
    lang = nextLang;
    say = words;
    [...tabs.children].forEach((b, i) => { b.textContent = TASKS[i][lang]; });
    // 처음부터 환불 한 건이 봉 앞에 서 있다
    if (!now) { send(TASKS[0]); return; }
    ticket.textContent = now[lang];
    tell(line);
  };
}

// 봉을 잡으면 손이 가리키는 각도로 1:1로 따라오고, 20도 넘게 올려 놓으면 승인이다
function holdArm(arm, pole, ready, approve, resting) {
  let hinge = null;
  arm.addEventListener('pointerdown', (e) => {
    const box = arm.parentElement.getBoundingClientRect();
    hinge = { x: box.left + arm.offsetLeft + arm.offsetWidth, y: box.top + arm.offsetTop + arm.offsetHeight / 2 };
    hinge.start = angle(e, hinge) - pole.value;
    arm.setPointerCapture(e.pointerId);
  });
  arm.addEventListener('pointermove', (e) => {
    if (!hinge) return;
    const want = angle(e, hinge) - hinge.start;
    const free = Math.max(-4, Math.min(UP + 8, want));
    pole.running = false;
    pole.set(ready() ? free : free * 0.12);
  });
  const drop = () => {
    if (!hinge) return;
    hinge = null;
    if (ready() && pole.value > 20) approve(); else pole.to(resting());
  };
  arm.addEventListener('pointerup', drop);
  arm.addEventListener('pointercancel', drop);
}

// 오른쪽 경첩에서 왼쪽으로 뻗은 봉: 수평이 0도, 위로 들수록 커진다
const angle = (e, hinge) => Math.atan2(hinge.y - e.clientY, hinge.x - e.clientX) * 180 / Math.PI;
