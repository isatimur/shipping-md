// Paper sizes in millimetres, portrait. "4x6" is the thermal label size, in inches.

export const PAPERS = {
  '4x6': { w: 101.6, h: 152.4, label: '4 x 6 in label' },
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const SHEET_PAPERS = ['a4', 'letter'];
export const UP_IDS = [2, 4];

/** What each document type needs. Labels default to the label size; the rest print on a sheet. */
export const KINDS = {
  labels: { label: 'Shipping labels', papers: PAPER_IDS, defaultPaper: '4x6' },
  slips: { label: 'Packing slips', papers: SHEET_PAPERS, defaultPaper: 'a4' },
  customs: { label: 'Customs summary', papers: SHEET_PAPERS, defaultPaper: 'a4' },
  picklist: { label: 'Pick list', papers: SHEET_PAPERS, defaultPaper: 'a4' },
};
export const KIND_IDS = Object.keys(KINDS);
