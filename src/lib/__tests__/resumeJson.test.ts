import { describe, expect, it } from 'vitest';

import { skills } from '@/data/resume/skills';
import tools from '@/data/resume/tools';
import {
  buildJsonResume,
  TOOLS_SKILL_NAME,
  toPlainText,
} from '@/lib/resumeJson';

const resume = buildJsonResume();

describe('toPlainText', () => {
  it.each([
    ['one\n    two\n\n  three ', 'one two three'],
    // A raw anchor whose title holds a `>` that a tag pattern reads as the
    // tag's end.
    ['see <a href="https://example.com" title="a > b">B</a>', 'see B'],
    ['a note<!-- not for readers --> ends', 'a note ends'],
    ['typed as vector<int> here', 'typed as vector<int> here'],
    [
      'stores vector<unsigned int> values',
      'stores vector<unsigned int> values',
    ],
    // Markup goes; the prose around it stays as written.
    ['See [docs](https://example.com).', 'See docs.'],
    ['first  \nsecond', 'first second'],
  ])('flattens %s', (input, expected) => {
    expect(toPlainText(input)).toBe(expected);
  });

  it('leaves comparisons and generics alone', () => {
    // The same literal is the positive case in
    // `scripts/__tests__/verify-export.test.ts`: what this conversion keeps, the
    // export gate has to accept.
    const text = 'latency < 50ms and throughput > 1k with Map<string, number>';

    expect(toPlainText(text)).toBe(text);
  });
});

describe('json resume document', () => {
  // Fork: no role here is part-time, so upstream's part-time check has nothing
  // to find, and no degree carries coursework.
  it('splits the degree string into studyType and area', () => {
    expect(resume.education[0]).toMatchObject({
      institution: 'Széchenyi István Egyetem',
      area: 'Computer Science Engineer',
      endDate: '2019',
    });
    // No leading "M.S."-style abbreviation, so nothing is guessed at.
    expect(resume.education[0]).not.toHaveProperty('studyType');
  });

  // Fork: this résumé lists tools rather than coursework, published as a
  // final skill entry that no category may shadow.
  it('appends the tools section as one more skill entry, in data order', () => {
    expect(resume.skills.at(-1)).toEqual({
      name: TOOLS_SKILL_NAME,
      keywords: tools.map((tool) => tool.name),
    });
    expect(skills.flatMap((skill) => skill.category)).not.toContain(
      TOOLS_SKILL_NAME,
    );
  });
});
