# Web_JonghyunLee

Jonghyun Lee 포트폴리오 웹사이트. Vite + Vanilla JS(ES Modules) + Three.js.
프레임워크 없이 **콘텐츠(데이터) / 컴포넌트 / 페이지 / 스타일**을 분리해 두어서,
새 프로젝트·뉴스 추가는 대부분 `src/content/` 파일 하나만 고치면 됩니다.

## 실행

```
npm install
npm run dev
```

- `npm install` — 최초 1회
- `npm run dev` — 개발 서버 실행, http://localhost:5173 (브라우저 자동 열림)
- `npm run build` — 배포용 정적 파일 → `dist/`
- `npm run preview` — 빌드 결과 로컬 확인

> Windows cmd에서는 `#` 가 주석이 아니므로 명령 뒤에 `# ...` 를 붙이지 마세요.

Node.js 18 이상 필요.

## 폴더 구조

```
Web_JonghyunLee/
├─ index.html (랜딩) / about.html / projects.html / project.html / publications.html / contact.html
│                         ← 페이지별 HTML 껍데기 (각자 src/pages/*.js 하나를 불러옴)
├─ public/
│  ├─ favicon.svg
│  └─ assets/
│     ├─ images/          ← 이미지: 페이지별 폴더 → 그 안에서 종류별
│     │  ├─ common/social/      여러 페이지가 함께 쓰는 SNS 아이콘 (About 독, Contact)
│     │  ├─ landing/tiles/      랜딩 카드 <프로젝트>-<비율>.webp (4x5 · 16x10 · 1x1)
│     │  ├─ about/profile/      프로필 사진
│     │  ├─ about/logos/        경력·마일스톤 로고
│     │  ├─ about/skills/       스킬 아이콘
│     │  ├─ projects/<slug>/    프로젝트별 썸네일(thumb, 캐러셀용)·card(목록 타일 520×606)·상세 이미지
│     │  ├─ projects/nabla/page/ Nabla 상세 — slices(Figma 렌더 조각)·timeline·community·platform 레이어
│     │  └─ publications/thumbs/ 논문 썸네일
│     ├─ videos/projects/<slug>/ 상세 페이지 영상 (GIF 대체 mp4 포함)
│     └─ files/           ← cv.pdf 등 다운로드 파일
├─ src/
│  ├─ content/            ★ 사이트 내용은 전부 여기 ★
│  │  ├─ site.js          네비게이션, 프로필/소개문, SNS 링크
│  │  ├─ landing.js       랜딩 문구(Bridging/Engineer/Designer) + 단계별 카드 배치
│  │  ├─ about.js         Interests, Milestone
│  │  ├─ experiences.js   Education / Corporate / Awards / Publications / Seminars / Exhibitions
│  │  ├─ skills.js        스킬 + 숙련도(1~5)
│  │  ├─ projects/        프로젝트 1개 = 파일 1개 (자동 등록)
│  │  │  ├─ index.js      카테고리·태그 목록, 정렬 규칙
│  │  │  ├─ _template.js  새 프로젝트용 템플릿
│  │  │  └─ nabla.js, fita.js, …
│  │  ├─ publications.js  논문 목록 + 필터(Category/Keywords/Date)
│  │  ├─ news.js          뉴스 데이터 (페이지는 레이아웃 디자인 후 추가 예정)
│  │  └─ ui.js            버튼·라벨 등 UI 문구 (EN/KR)
│  ├─ components/         header(네비·자동 숨김), search(인라인 검색), footer, cards, filters, icons
│  ├─ features/carousel3d/  Projects 상단 3D 굴절 캐러셀 (Three.js + 셰이더)
│  ├─ features/depthScroll/ 랜딩 깊이 스크롤 (원근 패럴랙스 + 공기원근법)
│  ├─ features/nablaPage/  Nabla 상세 페이지 (Figma 368:4133 슬라이스 + 스크롤 인터랙션 레이어)
│  ├─ lib/                page.js(공통 페이지 셸), i18n.js(EN/KR), dom.js(헬퍼), motion.js(스크롤 리빌)
│  ├─ pages/              페이지별 렌더 로직
│  └─ styles/
│     ├─ tokens.css       ★ 색상·폰트·크기·라운드 등 디자인 토큰 ★
│     ├─ base.css, layout.css
│     ├─ components/      header, ui, cards
│     └─ pages/           landing, about, projects, project, contact
└─ vite.config.js         루트의 *.html 을 자동으로 페이지로 인식
```

## 자주 하는 작업

### 새 프로젝트 추가
1. `src/content/projects/_template.js` 를 복사 → `my-project.js` 로 이름 변경 후 내용 작성
2. 이미지를 `public/assets/images/projects/my-project/` 에 넣기 (webp 권장, 가로 1920px 이하)
3. 끝. Projects 그리드, 3D 캐러셀, 검색, 상세 페이지(`/project.html?slug=my-project`)에 자동 반영
   - 순서: `order` 값 (작을수록 앞)
   - 캐러셀에서 빼려면 `carousel: false`, 잠시 숨기려면 `hidden: true`
   - 상세 페이지는 `sections[].blocks` 에 `image` / `text` / `video`(YouTube ID) 블록을 나열.
     블록이 없는 섹션은 상단 탭에서 흐리게 비활성 표시됩니다.
   - 필터용 태그는 `projects/index.js` 의 `tags`, 카테고리는 `categories` 에 정의

### 뉴스
News 페이지는 레이아웃 재디자인 전까지 제거된 상태입니다. 데이터는 `src/content/news.js` 에 남아 있으니,
페이지를 다시 만들 때 `news.html` + `src/pages/news.js` 를 추가하고 `site.js` 의 `navItems` 에 다시 넣으면 됩니다.

### 논문 추가
`src/content/publications.js` 의 `publications` 배열에 추가 (`category`, `keywords`, `year` 가 필터에 쓰임). 필터 항목은 `categories` / `keywordFilters` / `yearFilters`.

### 랜딩 카드 배치 바꾸기
`src/content/landing.js` 의 `layout` — 단계마다 `[타일, 거리(near/mid/far), x, y, 크기(L/M/S)]`. x·y 는 화면 비율(0~1).
타일 이미지는 `public/assets/images/landing/tiles/<프로젝트>-<비율>.webp` 로 넣으면 됩니다.

### 경력·전시·수상 추가 (About)
`src/content/experiences.js` 해당 그룹의 `items` 에 추가. 새 카드 그룹도 객체 하나로 추가 가능 (`column: 'left' | 'right'`).

### 새 페이지 추가
1. 루트에 `news.html` 생성 (다른 html 복사 후 `data-page`, script 경로만 변경)
2. `src/pages/news.js` 작성 — `createPage({ id, title, render, mount })` 사용
3. 네비게이션에 넣으려면 `src/content/site.js` 의 `navItems` 에 추가 (+ `ui.js` 에 라벨)

### 디자인 수정
- 색/폰트/크기: `src/styles/tokens.css` (1rem = 1920px 화면 기준 16px, 화면 폭에 비례해 축소)
- 특정 컴포넌트/페이지: `src/styles/components/*`, `src/styles/pages/*`

### 다국어 (EN / KR)
콘텐츠 텍스트는 `'문자열'` 또는 `{ en: '...', ko: '...' }` 둘 다 가능. `ko` 가 없으면 영어로 표시.

## 인터랙션 메모
- **상단 nav**: 페이지 최상단에서는 고정 위치, 아래로 스크롤하면 숨고 위로 스크롤하면 다시 나타남 (`components/header.js → initAutoHide`)
- **검색**: 돋보기 클릭 시 nav 가 검색창으로 전환, 프로젝트·논문을 실시간 검색. `Esc` 또는 바깥 클릭으로 닫기
- **랜딩**: 스크롤 1화면 = 1단계. 다음 단계 카드가 뒤에서 작고 흐리게 기다리다 제목과 함께 선형으로 다가옴. 멈춰 있으면 깊이 방향으로 아주 약하게 숨쉬듯 움직임 (`features/depthScroll/DepthScroll.js` 상단 상수로 조절)
- **About**: 섹션 등장 리빌, 배경 이름 패럴랙스, Interests 커서 조명, Milestone 은 스크롤에 맞춰 선이 좌→우로 그려지고 올리면 되돌아감, Experiences 카드가 차례로 올라오며 항목이 이어서 나타남
- **About 링크 dock**: 화면 하단에 고정
- **Contact**: 이메일 버튼은 주소를 클립보드에 복사, 나머지는 새 탭으로 열기
- **프로젝트 카드**: 호버 시에만 블러 + 어두운 반투명 + `Enter →`
- **Nabla 상세** (`features/nablaPage/nablaPage.js`, nabla.js 의 `layout: 'nabla'`): 본문은 Figma 렌더 이미지 조각, 움직이는 요소만 Figma 좌표(px)로 위에 얹음. 타임라인 카드 좌→우 등장, 커뮤니티 카드 순차 등장, As is/To be 모니터 30%→호버 100%, 제품 카드 웨이브(Sleipnir 에서 멈춤) 후 선 그리기, 페르소나·Mix Data·Set Parameters 애니메이션, Gradient Descent 영상과 진행률 카드 동기화, 모듈 오브젝트 부유, 좌측 섹션 인덱스(sticky)
- **3D 캐러셀** (`features/carousel3d/RefractionCarousel.js`):
  자동 회전, 드래그로 돌리기, 카드 클릭 시 상세 페이지 이동. 회전 속도·곡률·굴절 강도·블러·색수차 등은
  파일 상단 `DEFAULTS` 에서 조절. `prefers-reduced-motion` 사용자는 자동 회전 정지. WebGL 미지원 시 숨김.

## 채워 넣어야 할 것 (TODO)
- `src/content/site.js` — Website / Lab / LinkedIn / Instagram / Email 의 실제 URL (현재 `#` 또는 예시 주소)
- `public/assets/files/cv.pdf` — CV 파일
- `src/content/projects/nabla.js` — YouTube / Website 링크, Process·Appendix 섹션 이미지
- `src/content/projects/fevertime.js` — 썸네일 이미지
- 나머지 프로젝트(fita, genai-automotive, naver-store-visionos, break)의 상세 섹션

## 배포
`npm run build` → `dist/` 폴더를 정적 호스팅(Vercel, Netlify, GitHub Pages, Nginx 등)에 올리면 됩니다.
하위 경로(예: `user.github.io/portfolio/`)에 배포할 경우 `vite.config.js` 의 `base` 를 `'/portfolio/'` 로 변경.
