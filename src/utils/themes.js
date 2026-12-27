// Colour themes. index.html applies the saved one before the page is drawn.
export const THEMES = [
  { id: 'aurora', name: 'Aurora', swatch: 'linear-gradient(120deg, #120d2b, #7c3aed, #c0267e)' },
  { id: 'ocean', name: 'Ocean', swatch: 'linear-gradient(120deg, #061a33, #2563eb, #0891b2)' },
  { id: 'sunset', name: 'Sunset', swatch: 'linear-gradient(120deg, #260d1f, #c2410c, #be185d)' },
  { id: 'emerald', name: 'Emerald', swatch: 'linear-gradient(120deg, #04211f, #047857, #0e7490)' },
  { id: 'light', name: 'Light', swatch: 'linear-gradient(120deg, #ffffff, #eaf1fd, #2257bf)' },
];

export const currentTheme = () => document.documentElement.dataset.theme || 'light';

export const applyTheme = (id) => {
  const root = document.documentElement;
  root.dataset.theme = id;
  root.toggleAttribute('data-dark', id !== 'light');
  try {
    localStorage.setItem('worknest-theme', id);
  } catch {
    // Storage can be blocked; the colours still change for this visit.
  }
};
