function parseRgb(value) {
  const color = value.trim();
  const hex = color.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    let digits = hex[1].slice(0, 6);
    if (digits.length === 3) digits = [...digits].map((digit) => digit + digit).join('');
    return [0, 2, 4].map((index) => Number.parseInt(digits.slice(index, index + 2), 16)).join(' ');
  }

  const rgb = color.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*[\d.]+)?\s*\)$/i);
  if (rgb) return rgb.slice(1, 4).map((part) => Math.round(Number(part))).join(' ');

  const hsl = color.match(/^hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%(?:\s*,\s*[\d.]+)?\s*\)$/i);
  if (!hsl) return '';
  const hue = ((Number(hsl[1]) % 360) + 360) % 360 / 360;
  const saturation = Number(hsl[2]) / 100;
  const lightness = Number(hsl[3]) / 100;
  const channel = (offset) => {
    const k = (offset + hue * 12) % 12;
    const a = saturation * Math.min(lightness, 1 - lightness);
    return Math.round((lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255);
  };
  return [channel(0), channel(8), channel(4)].join(' ');
}

export function applyTheme(theme) {
  if (!theme) return;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedMode = window.localStorage.getItem('portfolio-theme-mode');
  const mode = savedMode === 'dark' || savedMode === 'light' ? savedMode : (theme.defaultMode === 'system' ? (prefersDark ? 'dark' : 'light') : theme.defaultMode);
  const colors = theme[mode] || theme.dark;
  const root = document.documentElement;
  const colorVars = {
    background: '--color-ink',
    surface: '--color-surface',
    cardBackground: '--color-panel',
    text: '--color-text',
    mutedText: '--color-muted',
    border: '--color-line',
    primary: '--color-ember',
    secondary: '--color-flame',
    navbar: '--color-navbar',
    footer: '--color-footer',
    button: '--color-button',
    buttonText: '--color-button-text',
  };
  Object.entries(colorVars).forEach(([key, variable]) => {
    const rgb = parseRgb(colors?.[key] || '');
    if (rgb) root.style.setProperty(variable, rgb);
  });

  const typography = theme.typography || {};
  if (typography.fontFamily) root.style.setProperty('--font-body', typography.fontFamily);
  if (typography.headingFontFamily) root.style.setProperty('--font-heading', typography.headingFontFamily);
  if (typography.baseFontSize) root.style.setProperty('--base-font-size', typography.baseFontSize);
  if (typography.lineHeight) root.style.setProperty('--base-line-height', typography.lineHeight);
  root.style.colorScheme = mode;
  root.dataset.themeMode = mode;
}

export function toggleThemeMode() {
  const next = document.documentElement.dataset.themeMode === 'dark' ? 'light' : 'dark';
  window.localStorage.setItem('portfolio-theme-mode', next);
  window.dispatchEvent(new Event('portfolio:theme-change'));
}
