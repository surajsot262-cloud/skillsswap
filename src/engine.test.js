import { describe, expect, it } from 'vitest';
import { runSelfTests } from './utils/selfTests.js';

describe('SkillSwap Engine Self-Test Suite (14 Scenarios)', () => {
  const results = runSelfTests();

  for (const result of results) {
    it(`#${result.id}: ${result.title}`, () => {
      expect(result.error).toBeNull();
      expect(result.passed).toBe(true);
    });
  }
});
