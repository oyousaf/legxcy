// Bike photos are stored twice: up to 900px wide, and a copy up to 600px wide
// beside it (…-600.webp) for cards and phones. Older or unconverted uploads
// have no small copy, so they get no srcset.
export const FULL = 900;
export const SMALL = 600;

export const smallName = (name) => name.replace(/\.webp$/, `-${SMALL}.webp`);

export const photoSet = (src = "") =>
  /-(cut|photo)\.webp$/.test(src) ? `${smallName(src)} ${SMALL}w, ${src} ${FULL}w` : undefined;
