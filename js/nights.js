// 279박: 점 하나가 하룻밤. 문질러 닫거나 동기화를 돌린다. 점은 모두 한 장의 그림판에 그린다
import { $, calm, make, tick } from './motion.js';

const TOTAL = 279;
const K = 330;                        // 점이 작아지는 용수철의 세기와 저항
const C = 24;

export function nights() {
  const grid = $('#nights-grid');
  const left = $('#nights-left');
  const button = $('#nights-run');
  const canvas = make('canvas');
  const pen = canvas.getContext('2d');
  const dots = Array.from({ length: TOTAL }, () => ({ v: 0, speed: 0, to: 0, due: 0 }));
  let size = { w: 0, cell: 0, columns: 18 };
  let tone = [];
  let say = null;
  let from = null;
  let awake = false;
  grid.append(canvas);

  const open = () => dots.reduce((n, d) => n + (d.to ? 0 : 1), 0);

  function measure() {
    const w = grid.clientWidth - 2 * parseFloat(getComputedStyle(grid).paddingLeft);
    const columns = w < 480 ? 16 : 18;
    const cell = w / columns;
    const dpr = Math.min(2, devicePixelRatio || 1);
    size = { w, cell, columns };
    canvas.width = w * dpr;
    canvas.height = Math.ceil(TOTAL / columns) * cell * dpr;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  // 색은 css가 정한다: 글자색이 열린 밤, 밑줄색이 닫힌 밤
  function paint() {
    const { w, cell, columns } = size;
    const look = getComputedStyle(grid);
    tone = [look.color, look.textDecorationColor];
    pen.clearRect(0, 0, w, cell * Math.ceil(TOTAL / columns));
    for (const shut of [1, 0]) {
      pen.fillStyle = tone[shut];
      pen.beginPath();
      dots.forEach((dot, i) => {
        const r = shut ? cell * 0.14 * Math.min(1, dot.v * 2) : cell * 0.27 * Math.max(0, 1 - dot.v);
        if (r < 0.2) return;
        const x = (i % columns + 0.5) * cell;
        const y = (Math.floor(i / columns) + 0.5) * cell;
        pen.moveTo(x + r, y);
        pen.arc(x, y, r, 0, 7);
      });
      pen.fill();
    }
  }

  function step(dt, now) {
    let busy = false;
    let changed = false;
    for (const dot of dots) {
      if (dot.due && now >= dot.due) { dot.due = 0; dot.to = dot.next; changed = true; }
      if (dot.due) busy = true;
      if (dot.v === dot.to && !dot.speed) continue;
      dot.speed += (K * (dot.to - dot.v) - C * dot.speed) * dt;
      dot.v += dot.speed * dt;
      if (Math.abs(dot.speed) < 0.02 && Math.abs(dot.v - dot.to) < 0.004) { dot.v = dot.to; dot.speed = 0; } else busy = true;
    }
    if (changed) count();
    paint();
    awake = busy;
    return busy;
  }

  const wake = () => {
    if (calm.matches) { dots.forEach((d) => { if (d.due) { d.to = d.next; d.due = 0; } d.v = d.to; }); count(); paint(); return; }
    if (!awake) { awake = true; tick(step); }
  };

  function count() {
    const n = open();
    left.textContent = n;
    button.textContent = n ? say.sync : say.reopen;
  }

  // 손이 지나간 선 위의 밤을 모두 닫는다
  function rub(event) {
    const box = canvas.getBoundingClientRect();
    const here = [(event.clientX - box.x) / size.cell - 0.5, (event.clientY - box.y) / size.cell - 0.5];
    const [px, py] = from || here;
    from = here;
    const steps = Math.max(1, Math.ceil(Math.hypot(here[0] - px, here[1] - py) * 2));
    for (let s = 1; s <= steps; s += 1) {
      const cx = px + (here[0] - px) * s / steps;
      const cy = py + (here[1] - py) * s / steps;
      dots.forEach((dot, i) => { if (!dot.to && Math.hypot(i % size.columns - cx, Math.floor(i / size.columns) - cy) < 0.95) { dot.to = 1; dot.due = 0; } });
    }
    count();
    wake();
  }

  // 손가락은 옆으로 문지르거나 톡 눌렀을 때만 닫는다. 위아래로 쓸어 넘기는 중에는 그대로 둔다
  let resting = null;
  grid.addEventListener('pointerdown', (e) => { from = null; if (e.pointerType === 'touch') resting = e; else rub(e); });
  grid.addEventListener('pointermove', (e) => {
    if (resting && Math.abs(e.clientX - resting.clientX) < 8) return;
    if (resting) { const first = resting; resting = null; rub(first); }
    rub(e);
  });
  grid.addEventListener('pointerup', () => { if (resting) rub(resting); resting = null; });
  for (const kind of ['pointercancel', 'pointerleave']) grid.addEventListener(kind, () => { from = resting = null; });
  button.addEventListener('click', () => {
    const next = open() ? 1 : 0;
    const now = performance.now();
    // 도중에 다시 누르면 아직 차례를 기다리던 점의 예약도 물린다
    dots.forEach((dot, i) => { if (dot.to === next) dot.due = 0; else Object.assign(dot, { next, due: now + 1 + (i % size.columns) * 22 + Math.floor(i / size.columns) * 34 }); });
    wake();
  });
  new ResizeObserver(() => { if (Math.abs(grid.clientWidth - 2 * parseFloat(getComputedStyle(grid).paddingLeft) - size.w) > 0.5) measure(); }).observe(grid);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);

  return (_, words) => { say = words; count(); };
}
