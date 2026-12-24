import { expect, test } from '@playwright/test';
import type { Result } from 'axe-core';
import { formatViolations } from '../../src/a11y/axe.js';

test(
  'formatViolations names each rule, its impact and its node count',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const violations = [
      {
        id: 'color-contrast',
        impact: 'serious',
        help: 'Elements must meet minimum color contrast ratio thresholds',
        nodes: [{}, {}, {}],
      },
      {
        id: 'image-alt',
        impact: 'critical',
        help: 'Images must have alternative text',
        nodes: [{}],
      },
    ] as unknown as Result[];

    expect(formatViolations(violations)).toEqual([
      'color-contrast (serious): Elements must meet minimum color contrast ratio thresholds — 3 nodes',
      'image-alt (critical): Images must have alternative text — 1 nodes',
    ]);
  },
);
