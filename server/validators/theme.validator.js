import { z } from 'zod';

// Only well-formed color literals are accepted. This blocks url(), expression(), var() and CSS injection.
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/i;
const HSL = /^hsla?\(\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}(?:\.\d+)?%\s*,\s*\d{1,3}(?:\.\d+)?%\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/i;
const color = z.string().trim().refine((v) => HEX.test(v) || RGB.test(v) || HSL.test(v), 'Must be a hex, rgb(a) or hsl(a) color');

const CSS_LENGTH = /^-?\d+(?:\.\d+)?(?:px|rem|em|%)$/;
const length = z.string().trim().regex(CSS_LENGTH, 'Must be a number with px, rem, em or % unit');
const FONT_FAMILY = /^[A-Za-z0-9 ,'"\-]{1,200}$/; // no ; : ( ) { } < > url()
const fontFamily = z.string().trim().regex(FONT_FAMILY, 'Invalid font family list');

export const colorSetSchema = z
  .object({
    primary: color, secondary: color, accent: color,
    background: color, surface: color, cardBackground: color,
    text: color, mutedText: color, border: color,
    navbar: color, footer: color, button: color, buttonText: color,
  })
  .strict();

export const themeSchema = z
  .object({
    light: colorSetSchema,
    dark: colorSetSchema,
    defaultMode: z.enum(['light', 'dark', 'system']),
    typography: z
      .object({
        fontFamily,
        headingFontFamily: fontFamily,
        baseFontSize: length,
        lineHeight: z.number().min(1).max(3),
        headingWeight: z.number().int().min(100).max(900),
        bodyWeight: z.number().int().min(100).max(900),
        scale: z.number().min(1).max(2),
      })
      .strict(),
    borderRadius: z.object({ sm: length, md: length, lg: length, full: length }).strict(),
    spacing: z.object({ unit: length, sectionGap: length, containerWidth: length, cardPadding: length }).strict(),
  })
  .strict();

export const themeUpdateSchema = themeSchema.deepPartial().superRefine((d, ctx) => {
  if (Object.keys(d).length === 0) ctx.addIssue({ code: 'custom', message: 'At least one field is required' });
});
export const themeRestoreSchema = z.object({ version: z.number().int().min(1).optional() }).strict();
