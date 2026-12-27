// 분당 600번 두드리는 크롤러를 실제 빈도로 날리고, 규칙 네 개로 막는다
import { $, Spring, calm, tick } from './motion.js';

const EVERY = 60 / 600;               // 크롤러가 한 번 두드리는 간격(초)
const PASS = 50 / 600;                // 규칙을 켠 뒤 지나가는 비율
const FAIL = [1300 / 5 / 600, 40 / 5 / 50];   // 지나간 요청 가운데 5xx로 끝난 비율
const PAPER = '#f4f4f1';
const YELLOW = '#ffc81e';
const RED = '#ff6b57';

export function wall() {
  const canvas = $('#wall-canvas');
  const pen = canvas.getContext('2d');
  const run = $('#wall-run');
  const rules = $('#wall-switch');
  const nums = [$('#wall-req'), $('#wall-err')];
  const dots = [];
  let say = null;
  let size = { w: 0, h: 0 };
  let stop = null;
  let owed = 0;
  let hot = 0;
  let count = 0;

  const guard = new Spring(0, (v) => {
    nums[0].textContent = Math.round(600 - 550 * v);
    nums[1].textContent = Math.round(1300 - 1260 * v).toLocaleString('en-US');
    if (!stop) draw();
  }, { duration: 0.6 });

  const wallX = () => size.w * 0.6;
  let lane = [0, 0];                  // 글과 단추 사이, 점이 날아가는 위아래 자리
  const band = () => lane;

  function spawn() {
    const [top, bottom] = band();
    const on = guard.target === 1;
    count += 1;
    const blocked = on && (count * PASS) % 1 >= PASS;
    dots.push({ x: -10, y: top + Math.random() * (bottom - top), v: size.w / 1.7, vy: 0, life: 1, blocked, bar: count % 4, bad: Math.random() < FAIL[on ? 1 : 0] });
  }

  function move(dot, dt) {
    if (dot.hit) { dot.x += dot.v * dt; dot.y += dot.vy * dt; dot.vy += 900 * dt; dot.life -= dt * 1.5; return dot.life > 0; }
    dot.x += dot.v * dt;
    if (dot.blocked && dot.x >= wallX() + dot.bar * 12 - 8) { dot.hit = true; dot.v *= -0.22 - Math.random() * 0.2; dot.vy = -90 - Math.random() * 130; }
    if (dot.x < size.w * 0.88) return true;
    if (dot.bad) hot = 1;
    return false;
  }

  function step(dt) {
    owed += dt;
    while (owed >= EVERY) { owed -= EVERY; spawn(); }
    for (let i = dots.length - 1; i >= 0; i -= 1) if (!move(dots[i], dt)) dots.splice(i, 1);
    hot = Math.max(0, hot - dt * 2.4);
    draw();
  }

  function draw() {
    pen.clearRect(0, 0, size.w, size.h);
    const [top, bottom] = band();
    drawServer(top, bottom);
    for (let i = 0; i < 4; i += 1) {
      const shut = Math.min(1, Math.max(0, guard.value * 1.6 - i * 0.2));
      const h = (bottom - top + 40) * shut;
      pen.fillStyle = YELLOW;
      pen.fillRect(wallX() + i * 12, top - 20, 4, h);
    }
    for (const dot of dots) {
      pen.globalAlpha = Math.max(0, dot.life);
      pen.fillStyle = dot.bad && !dot.hit ? RED : PAPER;
      pen.beginPath();
      pen.arc(dot.x, dot.y, 4, 0, 7);
      pen.fill();
    }
    pen.globalAlpha = 1;
  }

  function drawServer(top, bottom) {
    const x = size.w * 0.88;
    const h = (bottom - top - 5 * 8) / 6;
    for (let i = 0; i < 6; i += 1) {
      pen.fillStyle = '#33363d';
      pen.beginPath();
      pen.roundRect(x, top + i * (h + 8), size.w * 0.09, h, 6);
      pen.fill();
      if (hot > 0) { pen.globalAlpha = hot; pen.fillStyle = RED; pen.fill(); pen.globalAlpha = 1; }
    }
  }

  // 켜기 전에도 무엇을 하는 그림인지 보이게 날아가는 순간을 그려 둔다
  function still() {
    dots.length = 0;
    for (let i = 0; i < 17; i += 1) { spawn(); dots[i].x = size.w * 0.88 * ((i * 0.37 + 0.05) % 1); dots[i].blocked = false; }
    draw();
  }

  function toggle(on) {
    if (stop) { stop(); stop = null; }
    if (on) { dots.length = 0; stop = tick(step); }
    run.textContent = on ? say.stop : say.crawl;
  }

  new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    size = { w: canvas.clientWidth, h: canvas.clientHeight };
    const words = $('.wall__text');
    lane = [words.offsetTop + words.offsetHeight + 34, $('.wall__nums').offsetTop - 34];
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!stop) still();
  }).observe(canvas);
  // 화면 밖에서는 멈춘다
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && stop) toggle(false); }).observe(canvas);

  run.addEventListener('click', () => toggle(!stop));
  rules.addEventListener('click', () => {
    const on = rules.getAttribute('aria-checked') !== 'true';
    rules.setAttribute('aria-checked', on);
    guard.to(on ? 1 : 0);
    if (!stop && !calm.matches) toggle(true);
  });

  return (_, words) => { say = words; run.hidden = calm.matches; run.textContent = stop ? say.stop : say.crawl; };
}
