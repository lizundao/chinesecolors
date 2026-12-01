import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { colors, CAT_LABELS, slugify } from '../lib/colors';

export const GET: APIRoute = async () => {
  const stories = await getCollection('stories');
  const pageHexes = new Set(stories.map(s => s.data.color.toUpperCase()));
  const pageColors = colors.filter(c => pageHexes.has(c.hex.toUpperCase()));

  let text = `# Chinese Colors\n\n`;
  text += `> A reference of 320 traditional Chinese colors. Each color has a Chinese name, pinyin, English meaning, and hex/RGB/CMYK values. Dedicated pages with a story, color values and FAQ are written one color at a time.\n\n`;
  text += `Currently ${pageColors.length} color${pageColors.length === 1 ? '' : 's'} have a dedicated page.\n\n`;

  text += `## Dedicated color pages\n\n`;
  for (const c of pageColors) {
    const slug = slugify(c.name_en);
    text += `- [${c.name_en} / ${c.name_s} ${c.hex}](https://chinesecolors.org/colors/${slug}/): ${c.gloss_en}\n`;
  }
  text += '\n## All colors — name / English / pinyin / hex\n\n';

  for (const [key, label] of Object.entries(CAT_LABELS)) {
    const group = colors.filter(c => c.category === key);
    if (!group.length) continue;
    text += `### ${label} (${group.length})\n\n`;
    for (const c of group) {
      text += `- ${c.name_en} / ${c.name_s} / ${c.pinyin_tone} / ${c.hex}\n`;
    }
    text += '\n';
  }

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
