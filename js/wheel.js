// 부채꼴 카드 바퀴: 끌면 1:1로 따라오고, 놓은 속도로 굴러가 가까운 카드에 멈춘다
import { Spring, Speed, calm, $, make } from './motion.js';
import { CARDS } from './words.js';

const wrap = (value, size) => ((value % size) + size * 1.5) % size - size / 2;

export class Wheel {
  constructor(root, open) {
    this.root = root;
    this.hub = $('#hub');
    this.open = open;
    this.spread = calm.matches ? 1 : 0;
    this.nodes = [...CARDS, ...CARDS].map((card, i) => this.build(card, i));
    this.hub.append(...this.nodes.map((n) => n.link));
    this.turn = new Spring(0, () => this.draw(), { duration: 0.6, bounce: 0.12 });
    this.fan = new Spring(this.spread, (v) => { this.spread = v; this.draw(); }, { duration: 0.95, bounce: 0.16 });
    this.measure();
    this.listen();
  }

  build(card, i) {
    const link = make('a', `card card--${card.look}`);
    link.href = `#demo-${card.id}`;
    link.draggable = false;
    const pic = card.img ? '<img alt="" draggable="false" decoding="async">' : '';
    const big = card.big ? `<b class="card__big">${card.big}</b>` : '';
    link.innerHTML = `<span class="card__face">${pic}${big}<span class="card__art" aria-hidden="true"></span><span class="card__text"><strong></strong><small></small></span></span>`;
    link.addEventListener('click', (e) => this.press(e, card, link));
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) this.turn.to(this.nearest(i)); });
    return { link, card, i, near: null };
  }

  speak(lang) {
    for (const { link, card } of this.nodes) {
      $('strong', link).textContent = card[lang][0];
      $('small', link).textContent = card[lang][1];
      if (card.img) $('img', link).src = (lang === 'en' && card.imgEn) || card.img;
    }
  }

  measure() {
    const width = this.root.clientWidth;
    const small = width < 720;
    this.w = small ? Math.min(width * 0.66, Math.max(190, innerHeight * 0.31)) : Math.min(300, Math.max(236, width * 0.18), Math.max(200, innerHeight * 0.31));
    this.r = small ? Math.max(640, width * 1.5) : Math.max(1180, width * 0.9);
    this.gap = 2 * Math.asin(this.w * 1.045 / (2 * this.r));
    // 화살표 단추도 이 크기에 맞춰 자리를 잡으므로 한 겹 위에 둔다
    this.root.parentElement.style.setProperty('--w', `${this.w}px`);
    this.root.parentElement.style.setProperty('--r', `${this.r}px`);
    this.edge = Math.asin(Math.min(0.98, (width / 2 + this.w) / this.r)) / this.gap;
    this.draw();
  }

  draw() {
    const count = this.nodes.length;
    for (const node of this.nodes) {
      const { link, i } = node;
      const slot = wrap(i - this.turn.value, count);
      // 두 벌 가운데 가까운 쪽 여덟 장만 글쇠와 화면 낭독기에 내놓는다
      const near = slot >= -count / 4 && slot < count / 4;
      if (near !== node.near) { node.near = near; link.tabIndex = near ? 0 : -1; link.ariaHidden = near ? null : 'true'; }
      const seen = near || Math.abs(slot) < this.edge + 0.6;
      if (seen !== !link.hidden) link.hidden = !seen;
      if (!seen) continue;
      const angle = slot * this.gap * this.spread;
      const rise = (1 - this.spread) * this.w * 1.7;
      link.style.transform = `rotate(${angle.toFixed(5)}rad) translate3d(0, ${(rise - this.r).toFixed(2)}px, 0)`;
      link.style.zIndex = 20 - Math.round(Math.abs(slot));
    }
  }

  nearest(i) { return this.turn.target + wrap(i - this.turn.target, this.nodes.length); }

  step(by) { this.turn.to(Math.round(this.turn.target) + by); }

  press(event, card, link) {
    event.preventDefault();
    if (this.moved) return;
    this.open(card.id, link);
  }

  listen() {
    const { root } = this;
    let from = null;
    let speed = null;
    root.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      this.moved = false;
      this.turn.running = false;               // 구르던 중이면 그 자리에서 잡힌다
      from = { x: e.clientX, at: this.turn.value, id: e.pointerId };
      speed = new Speed();
    });
    root.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.x;
      if (!this.moved && Math.abs(dx) < 6) return;
      if (!this.moved) { this.moved = true; root.setPointerCapture(from.id); root.classList.add('is-held'); }
      this.turn.set(from.at - dx / (this.r * this.gap));
      speed.add(this.turn.value);
    });
    const drop = () => {
      if (!from) return;
      from = null;
      root.classList.remove('is-held');
      const v = this.moved ? speed.get() : 0;
      this.turn.to(Math.round(this.turn.value + v * 0.24), v);
    };
    root.addEventListener('pointerup', drop);
    root.addEventListener('pointercancel', drop);
    root.addEventListener('keydown', (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      this.step(by);
      // 카드가 두 벌이라 여덟 칸씩 옮겨도 그림이 같다. 글쇠로는 늘 첫 벌에 초점을 둔다
      const lap = Math.floor(this.turn.target / CARDS.length) * CARDS.length;
      this.turn.value -= lap;
      this.turn.target -= lap;
      const { link } = this.nodes[this.turn.target];
      link.hidden = false;
      link.focus({ preventScroll: true });
    });
    root.addEventListener('wheel', (e) => this.roll(e), { passive: false });
  }

  // 트랙패드 가로 밀기만 받는다. 세로 스크롤은 그대로 페이지로 간다
  roll(event) {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    this.turn.running = false;
    this.turn.set(this.turn.value + event.deltaX / (this.r * this.gap));
    clearTimeout(this.settle);
    this.settle = setTimeout(() => this.turn.to(Math.round(this.turn.value)), 90);
  }
}
