/** UI strings (labels, buttons). Add a key here, then use tr('group.key'). */
export default {
  nav: {
    home: { en: 'Jonghyun Lee', ko: '이종현' },
    about: { en: 'About', ko: '소개' },
    news: { en: 'News', ko: '소식' },
    projects: { en: 'Projects', ko: '프로젝트' },
    publications: { en: 'Publications', ko: '논문' },
    contact: { en: 'Contact', ko: '연락처' },
    search: { en: 'Search', ko: '검색' },
    menu: { en: 'Menu', ko: '메뉴' },
    back: { en: 'Back to projects', ko: '프로젝트 목록으로' },
  },
  common: {
    moveToTop: { en: 'Move to top', ko: '맨 위로' },
    copied: { en: 'Copied to clipboard', ko: '클립보드에 복사했습니다' },
    enter: { en: 'Enter', ko: '보기' },
    results: { en: 'Results', ko: '결과' },
    all: { en: 'All', ko: '전체' },
    noResults: { en: 'Nothing matches these filters.', ko: '조건에 맞는 항목이 없습니다.' },
    resetFilters: { en: 'Reset filters', ko: '필터 초기화' },
    readMore: { en: 'Read more', ko: '자세히 보기' },
  },
  filters: {
    category: { en: 'Category', ko: '분류' },
    tags: { en: 'Tags', ko: '태그' },
    journal: { en: 'Journal', ko: '학술지' },
    keywords: { en: 'Keywords', ko: '키워드' },
    date: { en: 'Date', ko: '연도' },
    topic: { en: 'Topic', ko: '주제' },
  },
  projects: {
    all: { en: 'All Projects', ko: '전체 프로젝트' },
    /* heading when a Category is picked — {x} = category label */
    byCategory: { en: '{x} Projects', ko: '{x} 프로젝트' },
  },
  publications: {
    all: { en: 'All Publications', ko: '전체 논문' },
    /* heading when a Year is picked — {x} = year */
    byYear: { en: 'Publications in {x}', ko: '{x}년 논문' },
    year: { en: 'Year', ko: '연도' },
    keywords: { en: 'Keywords', ko: '키워드' },
  },
  project: {
    info: 'Info',
    role: 'Role',
    period: 'Period',
    events: 'Events',
    notFound: { en: 'Project not found.', ko: '프로젝트를 찾을 수 없습니다.' },
    comingSoon: {
      en: 'Detailed case study is being prepared.',
      ko: '상세 페이지를 준비 중입니다.',
    },
    next: { en: 'Next project', ko: '다음 프로젝트' },
    inProgress: { en: 'Project description to be updated soon.', ko: '프로젝트 설명이 곧 업데이트될 예정입니다.' },
    inProgressSub: { en: 'Thank you for your patience.', ko: '기다려 주셔서 감사합니다.' },
    prevLabel: { en: 'Previous Project', ko: '이전 프로젝트' },
    nextLabel: { en: 'Next Project', ko: '다음 프로젝트' },
  },
  news: {
    latest: { en: 'Latest', ko: '최신 소식' },
    recent: { en: 'Recent News', ko: '최근 소식' },
    previous: { en: 'Previous News', ko: '지난 소식' },
    all: { en: 'All', ko: '전체' },
    showAll: { en: 'Show all', ko: '전체 보기' },
    showLess: { en: 'Show less', ko: '접기' },
  },
  search: {
    placeholder: { en: 'Search Projects, Publications', ko: '프로젝트, 논문 검색' },
    close: { en: 'Close search', ko: '검색 닫기' },
    empty: { en: 'No matches.', ko: '검색 결과가 없습니다.' },
    groups: {
      projects: { en: 'Projects', ko: '프로젝트' },
      publications: { en: 'Publications', ko: '논문' },
      news: { en: 'News', ko: '소식' },
    },
  },
};
