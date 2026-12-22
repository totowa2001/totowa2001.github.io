/**
 * Site-wide content: navigation, profile, social links → data/site.json
 * Image paths are relative to /public/assets.
 *
 * navItems     – pages in the centre navigation pill (order = display order); label = ui.js key
 * profile      – name, role, contact, cvUrl
 * socialLinks  – { key: { label, icon, url, asset?, contactIcon?, tile? } }
 *                tile: bg (tile colour, default white) · pad (rem, tile is 2.75rem) · fit ('contain' | 'cover') · scale
 * homeDock     – socialLinks keys shown in the About dock (order = display order)
 * contactLinks – socialLinks keys shown on the Contact page
 */
import data from './data/site.json';

export const navItems = data.navItems;
export const profile = data.profile;
export const socialLinks = data.socialLinks;
export const homeDock = data.homeDock;
export const contactLinks = data.contactLinks;
