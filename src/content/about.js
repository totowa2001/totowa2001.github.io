/**
 * About page content → data/about.json
 * (Profile, dock links → site.js; experiences, skills → their own files.)
 *
 * interests   – [{ title, desc }]
 * profileCard – left profile card (Figma "Website" 2:1540)
 * milestones  – [{ year, pos (0–1 along the line), width?, text ('\n' = line break), logo? }] — not shown in the current design
 */
import data from './data/about.json';

export const interests = data.interests;
export const profileCard = data.profileCard;
export const milestones = data.milestones;
