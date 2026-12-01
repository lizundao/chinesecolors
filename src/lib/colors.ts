import raw from '../data/colors.json';

export interface Color {
  name: string;
  name_s: string;
  name_t: string;
  pinyin: string;
  pinyin_plain: string;
  pinyin_compact: string;
  pinyin_tone: string;
  hex: string;
  rgb: number[];
  cmyk: number[];
  luma: number;
  name_en: string;
  gloss_en: string;
  category: string;
}

export const colors = raw as Color[];

export const CAT_LABELS: Record<string, string> = {
  red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green',
  blue: 'Blue', purple: 'Purple', pink: 'Pink', brown: 'Brown',
  gray: 'Gray', white: 'White', black: 'Black', gold: 'Gold',
};

export function slugify(en: string): string {
  return en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// WCAG 相对亮度 + 对比度选字色：始终挑对比度更高的一种，避免中间调翻车
export function relativeLuminance(rgb: number[]): number {
  const lin = rgb.slice(0, 3).map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

const LIGHT_TEXT_LUM = relativeLuminance([245, 242, 234]); // #f5f2ea
const DARK_TEXT_LUM = relativeLuminance([28, 28, 28]);     // #1c1c1c

export function textColor(rgb: number[]): string {
  const lum = relativeLuminance(rgb);
  // 浅字对比度: (lum+.05)/(LIGHT+.05) 当背景比浅字暗; 深字对比度: (lum+.05)/(DARK+.05) 当背景比深字亮
  const withDark = (lum + 0.05) / (DARK_TEXT_LUM + 0.05);
  const withLight = (LIGHT_TEXT_LUM + 0.05) / (lum + 0.05);
  return withDark >= withLight ? '#1c1c1c' : '#f5f2ea';
}

// 同色系近邻 + 跨色系近似色，用于内链
export function neighbors(c: Color, count = 4): Color[] {
  const dist = (a: Color, b: Color) =>
    Math.sqrt(a.rgb.reduce((s, v, i) => s + (v - b.rgb[i]) ** 2, 0));
  const same = colors.filter(x => x.category === c.category && x.hex !== c.hex)
    .sort((a, b) => dist(a, c) - dist(b, c));
  const other = colors.filter(x => x.category !== c.category)
    .sort((a, b) => dist(a, c) - dist(b, c));
  return [...same.slice(0, count - 1), ...other.slice(0, 1)];
}

export function storyUrl(c: Color, hasStory: boolean): string {
  return `/colors/${slugify(c.name_en)}/`;
}
