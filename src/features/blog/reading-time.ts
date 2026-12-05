import type { getNotionPage } from '@/features/notion/services/page';

const WORDS_PER_MINUTE = 200;

type NotionRecordMap = NonNullable<Awaited<ReturnType<typeof getNotionPage>>>;

export function getReadingMinutes(recordMap: NotionRecordMap): number {
  const words = Object.values(recordMap.block ?? {}).reduce((total, box) => {
    const value = box.value;
    // Notion can double-wrap a block in a role/value box; unwrap to the block itself.
    const block = 'value' in value ? value.value : value;
    const title = block.properties?.title;
    if (!Array.isArray(title)) return total;
    const blockWords = title.reduce((sum, item) => {
      const text = Array.isArray(item) ? item[0] : item;
      return sum + (typeof text === 'string' ? text.split(/\s+/).filter(Boolean).length : 0);
    }, 0);
    return total + blockWords;
  }, 0);

  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
