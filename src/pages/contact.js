import { createPage } from '../lib/page.js';
import { asset, esc } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { socialLinks, contactLinks } from '../content/site.js';
import { icons } from '../components/icons.js';
import { reveal } from '../lib/motion.js';
import '../styles/pages/contact.css';

/* line 1 ink, line 2 muted (Figma 30:11798) */
const message = {
  en: ['Thank you for reaching out.', 'I read every message and will get back to you as soon as I can.'],
  ko: ['연락 주셔서 감사합니다.', '보내주신 메시지는 모두 확인하며, 가능한 한 빨리 답변드리겠습니다.'],
};

/* Details strip along the bottom of the page — edit freely. `time: true` = live clock in KST. */
const details = [
  { label: { en: 'E-mail', ko: '이메일' }, value: () => emailAddress() },
  { label: { en: 'Affiliation', ko: '소속' }, value: { en: 'Computer Vision Lab, POSTECH', ko: 'POSTECH 컴퓨터비전 연구실' } },
  { label: { en: 'Languages (for Business)', ko: '업무 가능 언어' }, value: { en: 'Korean, English', ko: '한국어, 영어' } },
  { label: { en: 'Local Time', ko: '현지 시각' }, time: true },
];
const kst = () =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()) + ' KST (UTC +9)';

/** Pill label per link (Figma 30:11639). E-mail copies the address instead of opening a mail app. */
const labels = {
  email: { en: 'Copy E-Mail', ko: '이메일 복사' },
  instagram: { en: 'Link to Instagram', ko: 'Instagram 열기' },
  linkedin: { en: 'Link to LinkedIn', ko: 'LinkedIn 열기' },
  github: { en: 'Link to GitHub', ko: 'GitHub 열기' },
};

const emailAddress = () => (socialLinks.email.url || '').replace(/^mailto:/, '');

const pill = (key) => {
  const l = socialLinks[key];
  const label = esc(t(labels[key] || { en: l.label, ko: l.label }));
  const icon = `<span class="contact-pill__icon ${l.contactIcon ? 'is-brand' : ''}"><img src="${asset(l.contactIcon || l.icon)}" alt="" /></span>`;
  if (key === 'email') {
    return `<li><button type="button" class="pill contact-pill" data-action="copy-email" title="${esc(emailAddress())}">
      ${icon}<span class="contact-pill__label" data-label>${label}</span><span class="pill__end is-copy">${icons.copy}</span>
    </button></li>`;
  }
  const url = l.asset ? asset(l.url) : l.url;
  const ext = /^https?:/.test(url) ? 'target="_blank" rel="noopener"' : '';
  return `<li><a class="pill contact-pill" href="${esc(url)}" ${ext}>
    ${icon}<span class="contact-pill__label">${label}</span><span class="pill__end is-arrow">${icons.arrowUpRight}</span>
  </a></li>`;
};

createPage({
  id: 'contact',
  title: () => tr('nav.contact'),
  footer: false,
  render: () => `
    <div class="top-grad" aria-hidden="true"></div>
    <section class="contact">
      <h1 class="contact__title" data-reveal>${esc(tr('nav.contact'))}</h1>
      <div class="contact__msg">${t(message).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
      <ul class="contact-pills">${contactLinks.map(pill).join('')}</ul>
      <dl class="contact__details">
        ${details
          .map(
            (d) =>
              `<div><dt>${esc(t(d.label))}</dt><dd${d.time ? ' data-clock' : ''}>${esc(d.time ? kst() : typeof d.value === 'function' ? d.value() : t(d.value))}</dd></div>`,
          )
          .join('')}
      </dl>
    </section>`,
  mount: (main) => {
    const btn = main.querySelector('[data-action="copy-email"]');
    let timer;
    btn?.addEventListener('click', async () => {
      const label = btn.querySelector('[data-label]');
      try {
        await navigator.clipboard.writeText(emailAddress());
        label.textContent = tr('common.copied');
      } catch {
        label.textContent = emailAddress(); // clipboard blocked: show the address so it can be copied by hand
      }
      btn.classList.add('is-done');
      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = t(labels.email);
        btn.classList.remove('is-done');
      }, 1800);
    });
    const clock = main.querySelector('[data-clock]');
    const tick = setInterval(() => clock && (clock.textContent = kst()), 15000);
    const off = reveal(main);
    return () => {
      clearTimeout(timer);
      clearInterval(tick);
      off?.();
    };
  },
});
