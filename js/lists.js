// 성과 목록, 일하는 방식, 기술, 앱 빌드 숫자판
import { $, flip, make } from './motion.js';
import { KINDS, RESULTS, RULES, SKILLS } from './facts.js';

export function results() {
  const list = $('#results-list');
  const tabs = $('#filters');
  const rows = RESULTS.map((fact, i) => row(fact, i));
  list.append(...rows.map((r) => r.node));
  tabs.append(...KINDS.map((kind) => {
    const button = make('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', kind.id === 'all');
    button.addEventListener('click', () => choose(kind.id));
    return button;
  }));

  function row(fact, i) {
    const node = make('li', 'result', `<button type="button" class="result__head" aria-expanded="false" aria-controls="ev-${i}"><b></b><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><div class="result__more" id="ev-${i}" hidden><p></p></div>`);
    const head = $('button', node);
    const more = $('.result__more', node);
    if (fact.link) more.append(Object.assign(make('a', 'link'), { href: fact.link, target: '_blank', rel: 'noopener' }));
    head.addEventListener('click', () => {
      const open = head.getAttribute('aria-expanded') !== 'true';
      flip([...list.children, more].filter((n) => n !== node), () => { head.setAttribute('aria-expanded', open); more.hidden = !open; });
    });
    return { node, fact, head, more };
  }

  function choose(id) {
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', KINDS[i].id === id));
    flip(list.children, () => rows.forEach(({ node, fact }) => { node.hidden = id !== 'all' && !fact.kinds.includes(id); }));
  }

  return (lang, say) => {
    [...tabs.children].forEach((b, i) => { b.textContent = KINDS[i][lang]; });
    rows.forEach(({ fact, head, more }) => {
      $('b', head).textContent = fact.n[lang];
      $('span', head).textContent = fact[lang][0];
      $('p', more).textContent = fact[lang][1];
      if (fact.link) $('a', more).textContent = fact.link.replace('https://', '').split('#')[0];
      head.title = say.evidence;
    });
  };
}

// 화면 가운데에 온 줄만 또렷해진다
export function rules() {
  const list = $('#rules');
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-here', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
  return (lang) => {
    watch.disconnect();
    list.replaceChildren(...RULES[lang].map((text) => make('li', '', text)));
    [...list.children].forEach((li) => watch.observe(li));
  };
}

export const skills = () => (lang) => {
  $('#skill-list').innerHTML = SKILLS.map((s) => `<div><dt>${s[lang]}</dt><dd>${s[`${lang}V`] || s.v}</dd></div>`).join('');
};

const DATES = [
  { ko: '9월 18일', en: '18 Sep', ios: 69, android: 88 },
  { ko: '12월 24일', en: '24 Dec', ios: 194, android: 226 },
];

export function odometer() {
  const tabs = $('#app-dates');
  const wheels = { ios: $('#odo-ios'), android: $('#odo-android') };
  Object.values(wheels).forEach((host) => {
    host.innerHTML = `<span class="sr"></span>${'<i aria-hidden="true"><s>&nbsp;<br>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</s></i>'.repeat(3)}`;
  });
  tabs.append(...DATES.map((_, i) => {
    const button = make('button');
    button.type = 'button';
    button.addEventListener('click', () => show(i));
    return button;
  }));

  function show(now) {
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === now));
    for (const [key, host] of Object.entries(wheels)) {
      const value = DATES[now][key];
      $('.sr', host).textContent = value;
      host.style.transform = value < 100 ? 'translateX(-33.33%)' : 'none';   // 두 자리면 빈 첫 칸만큼 당긴다
      [...String(value).padStart(3, ' ')].forEach((char, i) => {
        const digit = host.children[i + 1].firstElementChild;
        digit.style.transform = `translateY(${-(char === ' ' ? 0 : Number(char) + 1) * 100 / 11}%)`;
      });
    }
  }
  show(1);
  return (lang) => [...tabs.children].forEach((b, i) => { b.textContent = DATES[i][lang]; });
}
