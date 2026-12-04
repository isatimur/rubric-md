// Paper sizes in millimetres, portrait. Orientation swaps width and height.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';

export const ORIENTATIONS = ['landscape', 'portrait'];
export const DEFAULT_ORIENTATION = 'landscape';

/** Page size in mm for a paper and an orientation. */
export function pageSize(paper, orientation) {
  const p = PAPERS[paper];
  return orientation === 'portrait' ? { w: p.w, h: p.h } : { w: p.h, h: p.w };
}
