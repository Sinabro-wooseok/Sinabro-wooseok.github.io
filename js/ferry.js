// 도크 페리 작은 판의 화면. 자리만 계산하고 움직임은 CSS transform 전환에 맡긴다
import { $, calm, make } from './motion.js';
import { BENCH, COLORS, newBoard, play, solve } from './ferry-rules.js';

const HOP = [{ transform: 'none' }, { transform: 'translateY(-34%) scale(.97,1.05)', offset: 0.45 }, { transform: 'translateY(0) scale(1.06,.93)', offset: 0.82 }, { transform: 'none' }];
const img = (name) => `<img src="assets/play/${name}.webp" alt="" draggable="false">`;

export function ferry() {
  const stage = $('#ferry');
  stage.innerHTML = '<div class="ferry__sea"></div><div class="ferry__dock"></div><div class="ferry__bench"></div>';
  const lanes = [0, 1, 2, 3].map((i) => laneButton(i));
  const bench = $('.ferry__bench', stage);
  bench.append(...Array.from({ length: BENCH }, () => make('i')));
  let say = null;
  let line = null;
  let aim = 0;
  let state = null;
  let guests = new Map();
  let boats = new Map();
  let queue = [];
  let size = { w: 0, h: 0 };

  function laneButton(i) {
    const button = make('button', 'ferry__lane');
    button.type = 'button';
    button.style.left = `${11 + i * 20}%`;
    const front = () => guests.get(state.lanes[i][0]?.id);
    button.addEventListener('pointerdown', () => front()?.classList.add('is-pressed'));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => button.addEventListener(e, () => front()?.classList.remove('is-pressed')));
    button.addEventListener('click', () => tap(i));
    stage.append(button);
    return button;
  }

  const spot = {
    lane: (lane, row) => [0.2 + lane * 0.2, 0.62 + row * 0.125, 1],
    bench: (seat) => [0.2 + seat * 0.2, 0.47, 0.9],
    boat: (seat, away) => [0.5 + (seat - 1) * 0.125 + away, 0.2, 0.82],
  };

  // sailing: 배와 같은 빠르기로 간다. wait: 배가 닿을 때까지 기다렸다 탄다
  function put(node, [x, y, scale], sailing = false, wait = 0) {
    node.at = [x, y, scale];
    node.classList.toggle('is-sailing', sailing);
    node.style.transitionDelay = wait ? `${wait}ms` : '';
    node.style.transform = `translate3d(${(x * size.w).toFixed(1)}px, ${(y * size.h).toFixed(1)}px, 0) scale(${scale})`;
  }

  function hop(guest, to, wait = 0) {
    const node = guests.get(guest.id);
    const same = node.at && node.at[0] === to[0] && node.at[1] === to[1];
    put(node, to, false, same ? 0 : wait);
    if (!same && !calm.matches) node.firstElementChild.animate(HOP, { duration: 430, delay: wait, easing: 'cubic-bezier(.4,0,.2,1)' });
  }

  function deal() {
    queue.forEach((job) => clearTimeout(job.timer));
    queue = [];
    [...guests.values(), ...[...boats.values()].flat()].forEach((n) => n.remove());
    state = newBoard();
    guests = new Map(state.lanes.flat().map((g) => [g.id, make('div', 'guest', img(`guest-${g.color}`))]));
    boats = new Map(COLORS.map((c) => [c, [make('div', 'boat', img(`boat-${c}`)), make('div', 'boat boat--hull', img(`boat-${c}`))]]));
    stage.append(...[...boats.values()].flat(), ...guests.values());
    stage.classList.add('is-dealing');
    settle();
    stage.getBoundingClientRect();
    stage.classList.remove('is-dealing');
    tell(null);
  }

  // 지금 판에 맞는 자리로 모두 보낸다
  function settle(at = state, wait = 0) {
    at.lanes.forEach((lane, i) => lane.forEach((g, row) => hop(g, spot.lane(i, row))));
    at.bench.forEach((g, seat) => hop(g, spot.bench(seat)));
    at.aboard.forEach((g, seat) => hop(g, spot.boat(seat, 0), wait));
    at.boats.forEach((color, i) => sail(color, i ? -0.66 - i * 0.6 : 0));
    lanes.forEach((b, i) => label(b, i));
  }

  const sail = (color, away) => boats.get(color).forEach((node) => put(node, [0.5 + away, 0.23, 1]));

  function label(button, i) {
    const front = state.lanes[i][0];
    button.setAttribute('aria-label', front ? say.lane(i + 1, say.colors[front.color]) : say.laneEmpty(i + 1));
    button.disabled = !front;
  }

  // 급히 이어 눌러도 막지 않는다. 남은 움직임을 바로 적용하고 그 자리에서 이어 간다
  const flush = () => { const jobs = queue; queue = []; jobs.forEach((job) => { clearTimeout(job.timer); job.run(); }); };
  const later = (ms, run) => {
    const job = { run };
    job.timer = setTimeout(() => { queue = queue.filter((j) => j !== job); run(); }, calm.matches ? 0 : ms);
    queue.push(job);
  };

  function tap(lane) {
    flush();
    lanes.forEach((b) => b.classList.remove('is-hint'));
    const next = play(state, lane);
    if (!next) { if (state.full) shake(); return; }
    if (next.full) { state = next; tell('lost'); shake(); return; }
    const before = state;
    state = next;
    if (!next.left.length) settle(); else depart(before, next);
    tell(next.boats.length ? 'left' : 'won');
  }

  const shake = () => bench.animate([0, -9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 380);

  function depart(before, next) {
    const [guest] = next.left[0].guests.slice(-1);
    hop(guest, spot.boat(2, 0));
    before.lanes.forEach((l, i) => next.lanes[i].forEach((g, row) => hop(g, spot.lane(i, row))));
    next.left.forEach(({ color, guests: party }, k) => later(420 + k * 900, () => {
      sail(color, 1.1);
      party.forEach((g, seat) => put(guests.get(g.id), spot.boat(seat, 1.1), true));
      const upcoming = next.left[k + 1];
      if (upcoming) { sail(upcoming.color, 0); upcoming.guests.forEach((g, seat) => hop(g, spot.boat(seat, 0), 460)); } else settle(next, 460);
    }));
  }

  function tell(key) {
    line = key;
    const count = { left: state.boats.length, hint: aim };
    $('#ferry-say').textContent = !key ? '' : key in count ? say[key](count[key]) : say[key];
    $('#ferry-hint').disabled = !state.boats.length || Boolean(state.full);
  }

  $('#ferry-new').addEventListener('click', deal);
  $('#ferry-hint').addEventListener('click', () => {
    const path = solve(state);
    if (!path) { tell('stuck'); return; }
    lanes.forEach((b, i) => b.classList.toggle('is-hint', i === path[0]));
    aim = path[0] + 1;
    tell('hint');
  });
  new ResizeObserver(() => {
    size = { w: stage.clientWidth, h: stage.clientHeight };
    stage.style.setProperty('--u', `${size.w}px`);
    [...guests.values(), ...[...boats.values()].flat()].forEach((n) => put(n, n.at));
  }).observe(stage);

  return (_, words) => {
    say = words;
    if (!state) deal(); else { lanes.forEach(label); tell(line); }
  };
}
