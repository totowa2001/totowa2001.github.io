import { createPage } from '../lib/page.js';
import { asset, esc } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { socialLinks, contactLinks } from '../content/site.js';
import { icons } from '../components/icons.js';
import '../styles/pages/contact.css';

const message = {
  en: ['Please expect a delay in my response due to my schedule.', 'Thank you.'],
  ko: ['일정상 답장이 늦어질 수 있는 점 양해 부탁드립니다.', '감사합니다.'],
};

/** Pill label per link (Figma 383:5745). E-mail copies the address instead of opening a mail app. */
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
    return `<li><button type="button" class="contact-pill" data-action="copy-email" title="${esc(emailAddress())}">
      ${icon}<span class="contact-pill__label" data-label>${label}</span><span class="contact-pill__end is-copy">${icons.copy}</span>
    </button></li>`;
  }
  const url = l.asset ? asset(l.url) : l.url;
  const ext = /^https?:/.test(url) ? 'target="_blank" rel="noopener"' : '';
  return `<li><a class="contact-pill" href="${esc(url)}" ${ext}>
    ${icon}<span class="contact-pill__label">${label}</span><span class="contact-pill__end is-arrow">${icons.arrowUpRight}</span>
  </a></li>`;
};

createPage({
  id: 'contact',
  title: () => tr('nav.contact'),
  footer: false,
  render: () => `
    <section class="page-hero page-hero--full">
      <div class="glow"></div>
      <div class="page-hero__inner">
        <h1 class="hero-title">Contact</h1>
        <div class="hero-desc">${t(message).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
        <ul class="contact-pills">${contactLinks.map(pill).join('')}</ul>
      </div>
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
    return () => clearTimeout(timer);
  },
});
