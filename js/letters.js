// 이름 글자: 포인터가 가까운 글자일수록 굵어진다
import { Spring, calm, make } from './motion.js';

const THIN = 420;
const BOLD = 1000;
const REST = 760;
let letters = [];

const weigh = (node) => (w) => { node.style.fontVariationSettings = `"wght" ${Math.round(w)}`; };

export function writeName(host, text) {
  letters = [];
  host.setAttribute('aria-label', text);
  const boxes = text.split(' ').map((word) => {
    const box = make('span', 'word');
    box.setAttribute('aria-hidden', 'true');
    for (const char of word) {
      const node = make('span', 'letter', char);
      const spring = new Spring(calm.matches ? REST : THIN, weigh(node), { duration: 0.55 });
      weigh(node)(spring.value);
      letters.push({ node, spring });
      box.append(node);
    }
    return box;
  });
  // 단어 사이에 빈칸을 넣어 글자로 읽는 쪽(검색, 복사)에서도 띄어 읽히게 한다
  host.replaceChildren(...boxes.flatMap((box, i) => (i ? [' ', box] : [box])));
  letters.forEach(({ spring }, i) => setTimeout(() => spring.to(REST), 80 * i));
}

function follow(event) {
  for (const { node, spring } of letters) {
    const box = node.getBoundingClientRect();
    const far = Math.hypot(event.clientX - box.x - box.width / 2, (event.clientY - box.y - box.height / 2) * 0.8);
    const near = Math.max(0, 1 - far / (box.height * 1.7));
    spring.to(THIN + (BOLD - THIN) * near * near * (3 - 2 * near));
  }
}

export function startLetters(host) {
  if (calm.matches) return;
  const area = host.closest('.hero');
  area.addEventListener('pointermove', follow, { passive: true });
  area.addEventListener('pointerleave', () => letters.forEach(({ spring }) => spring.to(REST)));
  area.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') letters.forEach(({ spring }) => spring.to(REST)); });
}
