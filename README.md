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
├─ index.html / projects.html / project.html / publications.html / contact.html
│                         ← 페이지별 HTML 껍데기 (각자 src/pages/*.js 하나를 불러옴)
├─ public/
│  ├─ favicon.svg
│  └─ assets/
│     ├─ images/          ← 모든 이미지 (profile, logos, skills, social, projects/<slug>, publications)
│     └─ files/           ← cv.pdf 등 다운로드 파일
├─ src/
│  ├─ content/            ★ 사이트 내용은 전부 여기 ★
│  │  ├─ site.js          네비게이션, 프로필/소개문, SNS 링크
│  │  ├─ home.js          Interests, Milestone
│  │  ├─ experiences.js   Education / Corporate / Awards / Publications / Seminars / Exhibitions
│  │  ├─ skills.js        스킬 + 숙련도(1~5)
│  │  ├─ projects/        프로젝트 1개 = 파일 1개 (자동 등록)
│  │  │  ├─ index.js      카테고리·태그 목록, 정렬 규칙
│  │  │  ├─ _template.js  새 프로젝트용 템플릿
│  │  │  └─ nabla.js, fita.js, …
│  │  ├─ publications.js  논문 목록 + 필터(저널/태그)
│  │  ├─ news.js          뉴스 데이터 (페이지는 레이아웃 디자인 후 추가 예정)
│  │  └─ ui.js            버튼·라벨 등 UI 문구 (EN/KR)
│  ├─ components/         header(네비·자동 숨김), search(인라인 검색), footer, cards, filters, icons
│  ├─ features/carousel3d/  Projects 상단 3D 굴절 캐러셀 (Three.js + 셰이더)
│  ├─ lib/                page.js(공통 페이지 셸), i18n.js(EN/KR), dom.js(헬퍼)
│  ├─ pages/              페이지별 렌더 로직
│  └─ styles/
│     ├─ tokens.css       ★ 색상·폰트·크기·라운드 등 디자인 토큰 ★
│     ├─ base.css, layout.css
│     ├─ components/      header, ui, cards
│     └─ pages/           home, projects, project, contact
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
`src/content/publications.js` 의 `publications` 배열에 추가. 저널 필터는 `journals`, 태그 필터는 `tagFilters`.

### 경력·전시·수상 추가 (Home)
`src/content/experiences.js` 해당 그룹의 `items` 에 추가. 새 카드 그룹도 객체 하나로 추가 가능 (`column: 'left' | 'right'`).

### 새 페이지 추가
1. 루트에 `about.html` 생성 (다른 html 복사 후 `data-page`, script 경로만 변경)
2. `src/pages/about.js` 작성 — `createPage({ id, title, render, mount })` 사용
3. 네비게이션에 넣으려면 `src/content/site.js` 의 `navItems` 에 추가 (+ `ui.js` 에 라벨)

### 디자인 수정
- 색/폰트/크기: `src/styles/tokens.css` (1rem = 1920px 화면 기준 16px, 화면 폭에 비례해 축소)
- 특정 컴포넌트/페이지: `src/styles/components/*`, `src/styles/pages/*`

### 다국어 (EN / KR)
콘텐츠 텍스트는 `'문자열'` 또는 `{ en: '...', ko: '...' }` 둘 다 가능. `ko` 가 없으면 영어로 표시.

## 인터랙션 메모
- **상단 nav**: 페이지 최상단에서는 고정 위치, 아래로 스크롤하면 숨고 위로 스크롤하면 다시 나타남 (`components/header.js → initAutoHide`)
- **검색**: 돋보기 클릭 시 nav 가 검색창으로 전환, 프로젝트·논문을 실시간 검색. `Esc` 또는 바깥 클릭으로 닫기
- **Home 링크 dock**: 화면 하단에 고정
- **프로젝트 카드**: 호버 시에만 블러 + 어두운 반투명 + `Enter →`
- **3D 캐러셀** (`features/carousel3d/RefractionCarousel.js`):
  자동 회전, 드래그로 돌리기, 카드 클릭 시 상세 페이지 이동. 회전 속도·곡률·굴절 강도·블러·색수차 등은
  파일 상단 `DEFAULTS` 에서 조절. `prefers-reduced-motion` 사용자는 자동 회전 정지. WebGL 미지원 시 숨김.

## 채워 넣어야 할 것 (TODO)
- `src/content/site.js` — Website / Lab / LinkedIn / Instagram / Email 의 실제 URL (현재 `#` 또는 예시 주소)
- `public/assets/files/cv.pdf` — CV 파일
- `src/content/projects/nabla.js` — YouTube / Website 링크, Process·Appendix 섹션 이미지
- `src/content/projects/fevertime.js` — 썸네일 이미지
- 나머지 프로젝트(fita, genai-automotive, naver-store-visionos, break)의 상세 섹션

## 배포 (GitHub Pages)
`.github/workflows/deploy.yml` 이 들어 있어서 `main` 브랜치에 push 하면 자동으로 빌드·배포됩니다.
저장소 이름에 맞는 하위 경로(`/저장소명/`)도 자동으로 설정되므로 `vite.config.js` 를 고칠 필요가 없습니다.

1. GitHub 저장소 → Settings → Pages → Source 를 **GitHub Actions** 로 선택 (최초 1회)
2. 코드를 수정하고 push → Actions 탭에서 진행 상황 확인 (1~2분)
3. 주소: `https://<GitHub아이디>.github.io/<저장소명>/`
   (저장소 이름을 `<GitHub아이디>.github.io` 로 만들면 `https://<GitHub아이디>.github.io/` 로 배포)

다른 정적 호스팅(Vercel, Netlify 등)에는 `npm run build` 후 `dist/` 폴더를 올리면 됩니다.
