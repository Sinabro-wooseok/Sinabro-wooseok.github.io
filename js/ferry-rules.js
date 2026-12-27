// 도크 페리 작은 판의 규칙과 풀이기. 화면을 모르는 순수 계산만 둔다
export const COLORS = ['yellow', 'red', 'blue', 'green'];
export const SEATS = 3;
export const BENCH = 4;

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

// 손님은 { id, color }. lanes[줄]의 0번이 맨 앞이다
function deal() {
  const guests = shuffle(COLORS.flatMap((color) => Array.from({ length: SEATS }, () => color))).map((color, id) => ({ id, color }));
  return { lanes: [0, 1, 2, 3].map((i) => guests.slice(i * 3, i * 3 + 3)), bench: [], boats: shuffle(COLORS), aboard: [], full: false };
}

// 줄 하나를 눌렀을 때의 다음 판. 규칙이 바뀌면 여기만 고친다
export function play(state, lane) {
  const [guest, ...rest] = state.lanes[lane];
  if (!guest || state.full || !state.boats.length) return null;
  const next = { ...state, lanes: state.lanes.map((l, i) => (i === lane ? rest : l)), bench: [...state.bench], boats: [...state.boats], aboard: [...state.aboard], left: [] };
  if (guest.color === next.boats[0]) next.aboard.push(guest);
  else if (next.bench.length < BENCH) next.bench.push(guest);
  else return { ...state, full: true };
  while (next.boats.length && next.aboard.length === SEATS) {
    next.left.push({ color: next.boats[0], guests: next.aboard });
    next.boats.shift();
    next.aboard = next.bench.filter((g) => g.color === next.boats[0]);
    next.bench = next.bench.filter((g) => g.color !== next.boats[0]);
  }
  return next;
}

const keyOf = (s) => `${s.lanes.map((l) => l.length).join('')}|${s.boats.length}`;

// 끝까지 태우는 순서를 찾는다. 없으면 null
export function solve(state, seen = new Set()) {
  if (!state.boats.length) return [];
  const key = keyOf(state);
  if (seen.has(key)) return null;
  seen.add(key);
  for (let lane = 0; lane < 4; lane += 1) {
    const next = play(state, lane);
    if (!next || next.full) continue;
    const rest = solve(next, seen);
    if (rest) return [lane, ...rest];
  }
  return null;
}

// 아무렇게나 눌렀을 때 얼마나 자주 지는지
function trouble(state, tries = 40) {
  let lost = 0;
  for (let t = 0; t < tries; t += 1) {
    let now = state;
    while (now.boats.length && !now.full) {
      const open = [0, 1, 2, 3].filter((i) => now.lanes[i].length);
      now = play(now, open[Math.floor(Math.random() * open.length)]);
    }
    if (now.full) lost += 1;
  }
  return lost / tries;
}

// 풀이기가 푼 판 가운데 너무 쉽지도 어렵지도 않은 것만 낸다
export function newBoard() {
  let spare = null;
  for (let i = 0; i < 400; i += 1) {
    const board = deal();
    if (!solve(board)) continue;
    spare = board;
    const hard = trouble(board);
    if (hard >= 0.35 && hard <= 0.8) return board;
  }
  return spare;
}
