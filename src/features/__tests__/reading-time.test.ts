import { getReadingMinutes } from '../blog/reading-time';

const text = (words: number) => 'word '.repeat(words).trim();

const recordMap = (titles: unknown[][]) => ({
  block: Object.fromEntries(titles.map((title, i) => [`b${i}`, { role: 'reader', value: { properties: { title } } }])),
});

describe('getReadingMinutes', () => {
  it('floors at 1 minute for short content', () => {
    expect(getReadingMinutes(recordMap([[['a'.repeat(50)]]]) as never)).toBe(1);
  });

  it('computes minutes at 200 words per minute, rounding to the nearest minute', () => {
    expect(getReadingMinutes(recordMap([[text(400)]]) as never)).toBe(2);
    expect(getReadingMinutes(recordMap([[text(300)]]) as never)).toBe(2);
  });

  it('floors at 1 minute for an empty record map', () => {
    expect(getReadingMinutes(recordMap([]) as never)).toBe(1);
  });

  it('ignores blocks with missing, undefined, or non-array titles without throwing', () => {
    const malformed = {
      block: {
        b1: { role: 'reader', value: { properties: { title: undefined } } },
        b2: { role: 'reader', value: {} },
        b3: { role: 'reader', value: { properties: { title: 'not an array' } } },
        b4: { role: 'reader', value: { properties: { title: [123, null] } } },
      },
    };

    expect(getReadingMinutes(malformed as never)).toBe(1);
  });
});
