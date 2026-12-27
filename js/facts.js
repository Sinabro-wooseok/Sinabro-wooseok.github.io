// 성과·경력·일하는 방식·기술. 숫자를 고칠 때는 근거 문장(둘째 줄)도 함께 고친다
const REPO = 'https://github.com/Sinabro-wooseok/';

export const KINDS = [
  { id: 'all', ko: '전체', en: 'All' },
  { id: 'open', ko: '공개 코드', en: 'Open source' },
  { id: 'ai', ko: 'AI·자동화', en: 'AI & automation' },
  { id: 'ops', ko: '연동·보안', en: 'Integrations & security' },
];

// [무엇을 했나, 어떻게 쟀나]
export const RESULTS = [
  { kinds: ['ai'], n: { ko: '6.9 → 2.9초', en: '6.9s → 2.9s' },
    ko: ['상담 챗봇의 숙소 검색 응답을 줄였습니다. 읽기 전용으로만 조회하고 개인정보는 가립니다. 12월 상담 가운데 상담원에게 넘어간 비율은 22%입니다.', 'AWS Bedrock 위에서 돌며, 실서버 응답 시간과 상담 기록으로 셌습니다.'],
    en: ['Cut stay-search replies in our support chatbot. It only reads data and masks personal details. In December, 22% of chats were handed to a person.', 'It runs on AWS Bedrock. Counted from production response times and chat logs.'] },
  { kinds: ['open', 'ai'], n: { ko: '권한 누출 0', en: '0 leaks' }, link: REPO + 'rag-guarded-search',
    ko: ['사내 문서 검색(RAG) 예제입니다. 볼 수 없는 문서는 점수에도 안 나오고, 근거가 부족하면 답하지 않습니다.', '질문 16개 평가에서 권한 누출 0, 거절 정확도 1.0. 첫 판은 0.75였고 고친 과정을 README에 적었습니다. 운영 데이터가 아닌 설계 검증용입니다.'],
    en: ['A document-search (RAG) example. Documents you may not see never appear, even in scores, and thin evidence gets no answer.', 'On a 16-question eval: 0 ACL leaks, refusal accuracy 1.0, up from 0.75 in the first version. A design-validation example, not production data.'] },
  { kinds: ['open'], n: { ko: 'FastAPI', en: 'FastAPI' }, link: REPO + 'fastapi-resilient-collector',
    ko: ['외부 데이터를 모아 BigQuery에 쌓는 수집기입니다. 세션 만료·요청 제한·일시 장애는 다시 시도하고, 빠진 줄은 저장 전에 막습니다.', '날짜 단위로 갈아 끼워 몇 번을 다시 돌려도 겹치지 않습니다. 테스트 18개.'],
    en: ['Collects external data into BigQuery. Session expiry, rate limits and brief outages are retried; missing rows are blocked before write.', 'Day-partition replaces make reruns idempotent. 18 tests.'] },
  { kinds: ['open'], n: { ko: 'Go · SQLite', en: 'Go · SQLite' }, link: REPO + 'go-sqlite-social',
    ko: ['친구 관계·타임라인·실시간 채팅 API입니다. 연결이 끊겨도 놓친 메시지를 이어 받습니다.', '새 언어를 익히며 만든 예제입니다. 동시성 검사를 켠 테스트와 설계 판단을 README에 적었습니다.'],
    en: ['Friendships, a timeline and real-time chat that picks up missed messages after a disconnect.', 'A learning project in a new language. Tests run with the race detector; trade-offs are in the README.'] },
  { kinds: ['ai'], n: { ko: '여섯 지점', en: '6 hook points' },
    ko: ['에이전트가 일하는 흐름의 여섯 지점에 훅을 걸어, 규칙을 부탁이 아니라 실행 단계에서 지키게 했습니다.', '세션 시작, 매 질문, 도구 실행 전과 후, 답변 끝, 대화 압축 직전입니다. 제 작업 환경의 파일을 센 것이고 내용은 공개하지 않습니다.'],
    en: ['Hooks at six points of the agent loop make rules run as code instead of sitting in a prompt.', 'Session start, every prompt, before and after each tool, the final answer, and before compaction. Counted from my own setup, which stays private.'] },
  { kinds: ['ops'], n: { ko: '회귀 검사 66건', en: '66 tests' },
    ko: ['에어비앤비 전체 스캔이 조용히 중간에 끊기던 문제입니다. 첫 진단이 틀린 것을 재현으로 확인하고 진짜 원인을 고쳤습니다.', '틀린 진단과 정정을 모두 운영 기록에 남겼고, 같은 문제를 막는 회귀 검사를 더했습니다.'],
    en: ['Airbnb scans were silently stopping early. My first diagnosis was wrong; I reproduced it and fixed the real cause.', 'The misdiagnosis and the correction are both in the ops log, and 66 regression tests now guard it.'] },
  { kinds: ['ops'], n: { ko: '30분마다', en: 'Every 30 min' },
    ko: ['공동호스트 권한이 어긋난 숙소를 자동으로 찾아냅니다. 76곳을 상태 네 가지로 나눠 대조합니다.', '에어비앤비의 권한과 위홈 기록을 함께 읽어 차이를 가립니다.'],
    en: ['Finds listings whose co-host permissions have drifted. 76 listings are sorted into four states.', 'Airbnb permissions and our own records are read side by side.'] },
  { kinds: ['ai'], n: { ko: '검사 81개', en: '81 tests' },
    ko: ['광고비 상한을 넘으면 스스로 멈추는 장치입니다. 전환 수와 실제 결제가 어긋난 것을 찾아 입찰 확대도 멈췄습니다.', '광고 플랫폼의 전환 수를 결제 데이터와 직접 대조했습니다.'],
    en: ['A guard that pauses ads past a spend cap. It also caught a conversion mismatch that stopped a bid scale-up.', 'Compared platform-reported conversions with real payment data.'] },
  { kinds: ['ai'], n: { ko: '호스트 89명', en: '89 hosts' },
    ko: ['AI 답장 초안을 모두에게 켜기 전에, 호스트 89명으로 하는 시범 운영과 진행·중단 기준부터 설계했습니다.', '감이 아니라 미리 정한 기준으로 도입을 결정합니다.'],
    en: ['Before turning on AI-drafted replies for everyone, I designed an 89-host pilot with go / no-go criteria.', 'The rollout is decided against criteria set in advance, not by feel.'] },
  { kinds: ['ai'], n: { ko: '절반 이하', en: 'Half the time' },
    ko: ['더추모에서 Cursor와 Claude를 들여와 퍼블리싱·기능 개발 기간을 절반 넘게 줄였습니다.', '도입 전후 비슷한 작업의 개발 기간을 견줬습니다.'],
    en: ['At The Choomo, bringing in Cursor and Claude cut publishing and feature time by more than half.', 'Compared delivery time for similar tasks before and after.'] },
  { kinds: ['ops'], n: { ko: '가려 둠', en: 'Kept private' },
    ko: ['보안 사고 대응과 권한 분리 경험이 있습니다. 회사 보안상 자세한 내용은 만나서 말씀드립니다.', '공개 페이지라 일부러 적지 않았습니다.'],
    en: ['Incident response and least-privilege work. For my employer’s sake, the details wait for an interview.', 'Left out on purpose on this public page.'] },
];

// from·to는 연도 + (달 - 1)/12
export const JOBS = [
  { from: 2026, to: 2027, url: 'https://www.wehome.me/',
    ko: ['위홈', '풀스택 개발자, 기술·운영 총괄', '2026.01 — 현재', '웹(PHP·JS), 백엔드 API, MySQL, AWS와 iOS·Android 앱. 에어비앤비 연동과 외부 달력 동기화, 아고다·투지아 API 개발(시범), 결제와 정산, 외부 서비스 30여 개와 정기 작업을 운영합니다.'],
    en: ['Wehome', 'Full-Stack Engineer, Head of Technology & Operations', 'Jan 2026 – Present', 'Web (PHP, JS), backend APIs, MySQL, AWS and the iOS and Android apps. Airbnb integration and external calendar sync, Agoda and Tujia APIs (in pilot), payments and settlement, 30+ external services and their scheduled jobs.'] },
  { from: 2025 + 4 / 12, to: 2026 + 1 / 12, url: 'https://thechoomo.co.kr/',
    ko: ['더추모', '웹개발자, 팀장(5명)', '2025.05 — 2026.01', '웹사이트를 단독으로 만들고 운영했습니다. 실시간 알림톡, 개발자가 아니어도 쓰는 관리자 화면.'],
    en: ['The Choomo', 'Web Developer, Team Lead (5)', 'May 2025 – Jan 2026', 'Built and ran the company website alone: real-time KakaoTalk alerts and a self-serve admin.'] },
  { from: 2023, to: 2025 + 4 / 12, side: true,
    ko: ['프리랜서', '웹퍼블리셔', '2023.01 — 2025.04, 병행', '업종이 다른 사이트의 구축·개편·운영. 반응형 재설계, 접근성 마크업, 쇼핑몰 오류 수정.'],
    en: ['Freelance', 'Web Publisher', 'Jan 2023 – Apr 2025, concurrent', 'Client sites across industries: responsive rebuilds, accessible markup and e-commerce fixes.'] },
  { from: 2024 + 8 / 12, to: 2025, side: true,
    ko: ['에어패스', 'AI 데이터', '2024.09 — 2024.12, 병행', '장애인 접근성 AI 과제의 행동·음성 데이터 전처리, 라벨링, 품질 검수.'],
    en: ['Airpass', 'AI Data Specialist', 'Sep – Dec 2024, concurrent', 'Labeled and quality-checked gesture and speech data for a government-funded accessibility AI.'] },
  { from: 2017 + 2 / 12, to: 2024 + 2 / 12,
    ko: ['리앤양', '웹개발자, 단독 팀장(6명)', '2017.03 — 2024.02', '입사 석 달 만에 팀장. Cafe24 자사몰의 화면, 결제, 회원등급·적립금·쿠폰을 7년간 맡았고 모바일 결제 단계를 줄였습니다.'],
    en: ['LeeAndYang', 'Web Developer, Sole Team Lead (6)', 'Mar 2017 – Feb 2024', 'Team lead three months in. Owned a Cafe24 store for seven years: storefront, payments, tiers, points and coupons, and a shorter mobile checkout.'] },
];

export const RULES = {
  ko: ['코드는 에이전트가 써도, 돈과 삭제, 고객 발송은 사람이 승인합니다.', '실서버 화면에서 확인하기 전에는 끝났다고 하지 않습니다.', '진단이 틀렸으면 조용히 넘기지 않고 기록으로 정정합니다.', '근거 없는 숫자는 이 페이지에 싣지 않았습니다.', '경계는 프롬프트가 아니라 코드에 둡니다.'],
  en: ['Agents may write the code; a person approves money, deletes and customer messages.', 'Nothing is done until it is checked on the live screen.', 'A wrong diagnosis gets corrected in writing, not quietly.', 'Numbers without evidence stay off this page.', 'Boundaries go in code, not in the prompt.'],
};

export const SKILLS = [
  { ko: '백엔드', en: 'Backend', v: 'PHP (CodeIgniter), MySQL, Python, Node.js, REST, cron' },
  { ko: '프론트', en: 'Frontend', v: 'TypeScript, React, Next.js, Tailwind, Framer Motion' },
  { ko: '앱·게임', en: 'Apps & games', v: 'Swift (iOS), Java (Android), Capacitor, Unity (C#), Maestro' },
  { ko: '클라우드', en: 'Cloud', v: 'AWS (EC2, RDS, Bedrock, CloudWatch), Cloudflare WAF, Sentry, Elasticsearch' },
  { ko: 'AI', en: 'AI', v: 'Claude Code, Claude API, MCP, AWS Bedrock, Cursor, Gemma' },
  { ko: '외부 연동', en: 'Integrations', v: 'Airbnb GraphQL, iCal (Booking.com, Agoda), Agoda YCS and Tujia APIs (pilot), 5 payment gateways', koV: 'Airbnb GraphQL, iCal(부킹닷컴·아고다), Agoda YCS·투지아 API(시범), 결제사 5곳' },
];
