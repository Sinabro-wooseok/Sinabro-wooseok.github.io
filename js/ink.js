// 잉크리퍼 화면을 덮은 먹을 붓질로 걷어 낸다. 절반 넘게 걷히면 나머지는 스스로 번져 사라진다
import { $, calm, tick } from './motion.js';

const OPENING = [[0.5, 0.2, 0.74, 0.34], [0.72, 0.4, 0.5, 0.56], [0.52, 0.68, 0.72, 0.8]];
const SWEEP = [[0.02, 0.12], [0.98, 0.2], [0.02, 0.42], [0.98, 0.5], [0.02, 0.74], [0.98, 0.84]];

function softDab() {
  const node = document.createElement('canvas');
  node.width = node.height = 96;
  const pen = node.getContext('2d');
  const soft = pen.createRadialGradient(48, 48, 17, 48, 48, 48);
  soft.addColorStop(0, 'rgba(0,0,0,.6)');
  soft.addColorStop(1, 'rgba(0,0,0,0)');
  pen.fillStyle = soft;
  pen.fillRect(0, 0, 96, 96);
  return node;
}

export function ink() {
  const stage = $('#ink');
  const cover = $('#ink-cover');
  const video = $('#ink-video');
  const button = $('#ink-play');
  const pen = cover.getContext('2d', { willReadFrequently: false });
  const tiny = document.createElement('canvas');
  tiny.width = 32; tiny.height = 18;
  const eye = tiny.getContext('2d', { willReadFrequently: true });
  const dab = softDab();
  let size = { w: 0, h: 0 };
  let last = null;
  let gone = calm.matches;
  let looked = 0;
  let say = null;

  function paint() {
    size = { w: cover.clientWidth, h: cover.clientHeight };
    if (!size.w) return;
    const dpr = Math.min(1, 760 / size.w);      // 가장자리가 번진 먹이라 작게 그려 늘려도 같다
    cover.width = size.w * dpr;
    cover.height = size.h * dpr;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.fillStyle = '#0b0c10';
    pen.fillRect(0, 0, size.w, size.h);
    OPENING.forEach(([a, b, c, d]) => stroke([a * size.w, b * size.h], [c * size.w, d * size.h]));
  }

  // 붓 한 획: 미리 그려 둔 번진 점을 굵기만 바꿔 촘촘히 찍는다
  function stroke(from, to) {
    const radius = Math.max(34, size.w * 0.058);
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const steps = Math.max(1, Math.ceil(length / (radius * 0.22)));
    pen.globalCompositeOperation = 'destination-out';
    for (let i = 0; i <= steps; i += 1) {
      const x = from[0] + (to[0] - from[0]) * i / steps;
      const y = from[1] + (to[1] - from[1]) * i / steps;
      const r = radius * (0.8 + 0.35 * Math.abs(Math.sin(x * 0.031 + y * 0.047)));
      pen.drawImage(dab, x - r, y - r, r * 2, r * 2);
    }
    pen.globalCompositeOperation = 'source-over';
  }

  function clearedShare() {
    eye.clearRect(0, 0, 32, 18);
    eye.drawImage(cover, 0, 0, 32, 18);
    const { data } = eye.getImageData(0, 0, 32, 18);
    let open = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 110) open += 1;
    return open / (32 * 18);
  }

  function vanish() {
    if (gone) return;
    gone = true;
    stage.classList.add('is-clear');
    start();
  }

  const start = () => video.play().then(speak, speak);

  function rub(event) {
    if (gone) return;
    const box = cover.getBoundingClientRect();
    const here = [event.clientX - box.x, event.clientY - box.y];
    stroke(last || here, here);
    last = here;
    stage.classList.add('is-touched');
    if (event.timeStamp - looked > 260) { looked = event.timeStamp; if (clearedShare() > 0.52) vanish(); }
  }

  // 단추로 걷을 때는 붓이 갈지자로 한 번 훑는다
  function sweep() {
    stage.classList.add('is-touched');
    let t = 0;
    let at = SWEEP[0].map((v, i) => v * (i ? size.h : size.w));
    tick((dt) => {
      if (gone) return false;
      t = Math.min(1, t + dt / 1.1);
      const leg = Math.min(SWEEP.length - 2, Math.floor(t * (SWEEP.length - 1)));
      const part = t * (SWEEP.length - 1) - leg;
      const to = [0, 1].map((i) => (SWEEP[leg][i] + (SWEEP[leg + 1][i] - SWEEP[leg][i]) * part) * (i ? size.h : size.w));
      stroke(at, to);
      at = to;
      if (t < 1) return true;
      vanish();
      return false;
    });
  }

  function speak() { button.textContent = !gone ? say.clean : video.paused ? say.play : say.pause; }

  button.addEventListener('click', () => {
    if (!gone) sweep();
    else if (video.paused) start();
    else { video.pause(); speak(); }
  });
  cover.addEventListener('pointerdown', (e) => { last = null; rub(e); });
  cover.addEventListener('pointermove', rub, { passive: true });
  cover.addEventListener('pointerleave', () => { last = null; });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && !video.paused) { video.pause(); speak(); } }).observe(stage);
  if (gone) stage.classList.add('is-clear'); else new ResizeObserver(() => { if (!gone && Math.abs(cover.clientWidth - size.w) > 1) paint(); }).observe(cover);

  return (_, words) => { say = words; speak(); };
}
