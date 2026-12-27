// 모든 움직임이 함께 쓰는 한 개의 시계와 용수철
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

const jobs = new Set();
let raf = 0;
let last = 0;

function loop(now) {
  const dt = Math.max(0, Math.min(0.034, (now - last) / 1000));
  last = now;
  for (const job of jobs) if (job(dt, now) === false) jobs.delete(job);
  raf = jobs.size ? requestAnimationFrame(loop) : 0;
}

// job은 매 장 불리고, false를 돌려주면 멈춘다
export function tick(job) {
  jobs.add(job);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  return () => jobs.delete(job);
}

// 길이(초)와 튐(0~1)으로 정하는 용수철. 도중에 목적지를 바꿔도 자리와 속도를 이어받는다
export class Spring {
  constructor(value, draw, { duration = 0.42, bounce = 0 } = {}) {
    Object.assign(this, { value, target: value, velocity: 0, draw, running: false });
    this.tune(duration, bounce);
  }

  tune(duration, bounce = 0) {
    this.k = (2 * Math.PI / duration) ** 2;
    this.c = 4 * Math.PI * (1 - bounce) / duration;
  }

  to(target, velocity) {
    this.target = target;
    if (velocity !== undefined) this.velocity = velocity;
    if (calm.matches) return this.set(target);
    if (!this.running) { this.running = true; this.stop?.(); this.stop = tick((dt) => this.step(dt)); }
    return this;
  }

  // 손을 따라 바로 옮긴다
  set(value) {
    this.value = this.target = value;
    this.velocity = 0;
    this.draw(value);
    return this;
  }

  step(dt) {
    if (!this.running) return false;
    for (let left = dt; left > 0; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240);
      this.velocity += (-this.k * (this.value - this.target) - this.c * this.velocity) * h;
      this.value += this.velocity * h;
    }
    const still = Math.abs(this.velocity) < 0.002 && Math.abs(this.value - this.target) < 0.0005;
    if (still) { this.value = this.target; this.velocity = 0; this.running = false; }
    this.draw(this.value);
    return !still;
  }
}

// 손을 뗀 순간의 속도(초당 값)를 최근 움직임에서 구한다
export class Speed {
  constructor() { this.log = []; }
  add(value) {
    const now = performance.now();
    this.log.push([now, value]);
    while (this.log.length > 2 && now - this.log[0][0] > 90) this.log.shift();
  }
  get() {
    if (this.log.length < 2) return 0;
    const [t0, v0] = this.log[0];
    const [t1, v1] = this.log[this.log.length - 1];
    if (performance.now() - t1 > 80 || t1 === t0) return 0;
    return (v1 - v0) / (t1 - t0) * 1000;
  }
}

// 자리가 바뀐 요소를 옛 자리에서 새 자리로 미끄러지게 한다
export function flip(nodes, change) {
  // 지금 보이는 자리를 잰 뒤에 하던 움직임을 거둬야, 빠르게 여닫아도 그 자리에서 이어진다
  const before = new Map([...nodes].map((n) => [n, n.offsetParent ? n.getBoundingClientRect() : null]));
  for (const node of before.keys()) node.getAnimations().forEach((a) => { if (a.id === 'flip') a.cancel(); });
  change();
  if (calm.matches) return;
  for (const [node, from] of before) {
    if (!node.offsetParent) continue;
    const to = node.getBoundingClientRect();
    if (from && Math.abs(from.top - to.top) < 1) continue;
    const frames = from
      ? [{ transform: `translateY(${from.top - to.top}px)` }, { transform: 'none' }]
      : [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }];
    node.animate(frames, { id: 'flip', duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
}

export const $ = (selector, root = document) => root.querySelector(selector);

export function make(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}
