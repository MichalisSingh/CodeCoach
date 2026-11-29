// State colours for visualizer marks. Validated with the dataviz palette checker
// against both the light (#ffffff) and dark (#11141b) panel surfaces. The CVD
// separation of amber↔green sits in the "needs secondary encoding" band, so every
// state is also shown as a text pointer / glyph under the mark and in the legend.
export const STATE_COLORS = {
  default: { light: '#94a3b8', dark: '#4b5568' },
  compare: { light: '#d97706', dark: '#d97706' },
  swap: { light: '#0284c7', dark: '#0284c7' },
  pivot: { light: '#a855f7', dark: '#a855f7' },
  sorted: { light: '#16a34a', dark: '#16a34a' },
};

export const STATE_LABELS = {
  compare: 'Comparing',
  swap: 'Swapping / writing',
  pivot: 'Pivot / key / min',
  sorted: 'In final position',
};
