import { createPage } from '../lib/page.js';
import { asset, esc } from '../lib/dom.js';
import { t, tr } from '../lib/i18n.js';
import { socialLinks, contactLinks } from '../content/site.js';
import '../styles/pages/contact.css';

const message = {
  en: ['Please expect a delay in my response due to my schedule.', 'Thank you.'],
  ko: ['일정상 답장이 늦어질 수 있는 점 양해 부탁드립니다.', '감사합니다.'],
};

createPage({
  id: 'contact',
  title: () => tr('nav.contact'),
  footer: false,
  render: () => `
    <section class="page-hero page-hero--full">
      <div class="glow"></div>
      <div class="page-hero__inner">
        <h1 class="hero-title">Contacts</h1>
        <div class="hero-desc">${t(message).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
        <ul class="contact-links">
          ${contactLinks
            .map((k) => socialLinks[k])
            .map((l) => {
              const url = l.asset ? asset(l.url) : l.url;
              const ext = /^https?:/.test(url) ? 'target="_blank" rel="noopener"' : '';
              const brand = Boolean(l.contactIcon);
              return `<li><a class="${brand ? 'is-brand' : ''}" href="${esc(url)}" ${ext} aria-label="${esc(l.label)}" title="${esc(l.label)}"><img src="${asset(l.contactIcon || l.icon)}" alt="" /></a></li>`;
            })
            .join('')}
        </ul>
      </div>
    </section>`,
});
