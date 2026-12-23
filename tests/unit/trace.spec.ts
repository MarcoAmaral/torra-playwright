import { expect, test } from '@playwright/test';
import {
  checkTrace,
  collectionCaseIds,
  parseBasisIds,
  parseCases,
  renderMatrix,
  specCaseIds,
  type TestCase,
} from '../../src/trace/cases.js';

const caseMarkdown = `# Shop

### TC-TORRA-030 The shop lists seven coffees

- **Basis:** V10-SHOP-01
- **Technique:** Equivalence partitioning
- **Tags:** @smoke @e2e @p0 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop.
- **Expected:** The Shop heading and 7 coffee cards, among them Sul de Minas and Mogiana Dark.

### TC-TORRA-031 The logo looks right

- **Basis:** V10-SHOP-01
- **Technique:** Checklist-based
- **Tags:** @regression @manual @p3 @manual-only @shop
- **Spec:** manual-only — a visual judgement
- **Expected:** The logo is crisp.
`;

function makeCase(overrides: Partial<TestCase> = {}): TestCase {
  return {
    id: 'TC-TORRA-030',
    title: 'The shop lists seven coffees',
    basis: ['V10-SHOP-01'],
    technique: 'Equivalence partitioning',
    tags: ['@smoke', '@e2e', '@p0', '@automated', '@shop'],
    spec: 'tests/ui/shop.spec.ts',
    file: 'docs/test-cases/shop.md',
    ...overrides,
  };
}

function check(overrides: {
  cases?: TestCase[];
  basisIds?: string[];
  specs?: Map<string, string[]>;
  collectionIds?: string[];
}): string[] {
  return checkTrace({
    cases: [makeCase()],
    basisIds: ['V10-SHOP-01'],
    specs: new Map([['tests/ui/shop.spec.ts', ['TC-TORRA-030']]]),
    collectionIds: [],
    ...overrides,
  });
}

test(
  'parseCases reads every field of a case',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const [auto, manual] = parseCases(caseMarkdown, 'docs/test-cases/shop.md');

    expect(auto).toEqual({
      id: 'TC-TORRA-030',
      title: 'The shop lists seven coffees',
      basis: ['V10-SHOP-01'],
      technique: 'Equivalence partitioning',
      tags: ['@smoke', '@e2e', '@p0', '@automated', '@shop'],
      spec: 'tests/ui/shop.spec.ts',
      file: 'docs/test-cases/shop.md',
    });
    expect(manual).toMatchObject({ id: 'TC-TORRA-031', spec: null });
  },
);

test(
  'parseBasisIds reads the id of every basis item line',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const markdown = [
      '## Shop',
      '- **V10-SHOP-01** The shop lists every coffee.',
      'A paragraph that mentions **V10-NOPE-09** in passing.',
      '- **V10-SHOP-02** Filters narrow the list.',
    ].join('\n');

    expect(parseBasisIds(markdown)).toEqual(['V10-SHOP-01', 'V10-SHOP-02']);
  },
);

test(
  'parseBasisIds reads a feature name that holds a digit',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const markdown = '- **V10-A11Y-01** Every page meets WCAG 2.2 AA.';

    expect(parseBasisIds(markdown)).toEqual(['V10-A11Y-01']);
  },
);

test(
  'specCaseIds finds ids at the start of test titles only',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const source = [
      "test('TC-TORRA-001 x', async () => {});",
      'test(`TC-TORRA-031 roast filter: ${v}`, async () => {});',
      "test.fail('TC-TORRA-002 y', async () => {});",
      "test('the title mentions TC-TORRA-777 in its text', async () => {});",
      "// test('TC-TORRA-888 commented out', async () => {});",
      '// see TC-TORRA-999',
    ].join('\n');

    expect(specCaseIds(source)).toEqual(['TC-TORRA-001', 'TC-TORRA-031', 'TC-TORRA-002']);
  },
);

test(
  'collectionCaseIds finds pm.test ids in every script',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const collection = {
      item: [
        {
          name: 'folder',
          item: [
            {
              event: [
                {
                  listen: 'test',
                  script: {
                    exec: [
                      "pm.test('TC-TORRA-260 health', () => {});",
                      "pm.test('plain', () => {});",
                    ],
                  },
                },
              ],
            },
          ],
        },
        { event: [{ script: { exec: ['pm.test("TC-TORRA-261 releases", () => {});'] } }] },
      ],
    };

    expect(collectionCaseIds(collection)).toEqual(['TC-TORRA-260', 'TC-TORRA-261']);
  },
);

test(
  'checkTrace passes a consistent set',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(check({})).toEqual([]);
  },
);

test(
  'checkTrace reports a case whose spec has no test with its id',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problems = check({ specs: new Map([['tests/ui/shop.spec.ts', []]]) });

    expect(problems).toEqual(['TC-TORRA-030 has no test in tests/ui/shop.spec.ts']);
  },
);

test(
  'checkTrace reports a test id that no case defines',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problems = check({
      specs: new Map([['tests/ui/shop.spec.ts', ['TC-TORRA-030', 'TC-TORRA-999']]]),
    });

    expect(problems).toEqual(['tests/ui/shop.spec.ts: TC-TORRA-999 is not a case']);
  },
);

test(
  'checkTrace reports a duplicate case id',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problems = check({
      cases: [
        makeCase({ file: 'docs/test-cases/shop.md' }),
        makeCase({ file: 'docs/test-cases/shell.md' }),
      ],
    });

    expect(problems).toEqual(['TC-TORRA-030 is defined twice (shop.md, shell.md)']);
  },
);

test(
  'checkTrace reports an unknown basis id and a basis item with no case',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problems = check({
      cases: [makeCase({ basis: ['V10-NOPE-01'] })],
      basisIds: ['V10-SHOP-01', 'V10-SHOP-02'],
    });

    expect(problems).toEqual([
      'TC-TORRA-030 cites V10-NOPE-01, which is not in the test basis',
      'V10-SHOP-01 has no case',
      'V10-SHOP-02 has no case',
    ]);
  },
);

test(
  'checkTrace reports a case without exactly one suite, level, priority and automation tag, or without a feature tag',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const cases = [
      makeCase({ tags: ['@e2e', '@p0', '@automated', '@shop'] }),
      makeCase({
        id: 'TC-TORRA-031',
        tags: ['@smoke', '@e2e', '@api', '@p0', '@automated', '@shop'],
      }),
      makeCase({ id: 'TC-TORRA-032', tags: ['@smoke', '@e2e', '@automated', '@shop'] }),
      makeCase({ id: 'TC-TORRA-033', tags: ['@smoke', '@e2e', '@p0', '@shop'] }),
      makeCase({ id: 'TC-TORRA-034', tags: ['@smoke', '@e2e', '@p0', '@automated'] }),
    ];
    const specs = new Map([['tests/ui/shop.spec.ts', cases.map((c) => c.id)]]);

    const problems = check({ cases, specs });

    expect(problems).toEqual([
      'TC-TORRA-030 needs exactly one suite tag',
      'TC-TORRA-031 needs exactly one level tag',
      'TC-TORRA-032 needs exactly one priority tag',
      'TC-TORRA-033 needs exactly one automation tag',
      'TC-TORRA-034 needs a feature tag',
    ]);
  },
);

test(
  'checkTrace reports an unknown technique',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problems = check({ cases: [makeCase({ technique: 'Gut feeling' })] });

    expect(problems).toEqual(['TC-TORRA-030 has an unknown technique: Gut feeling']);
  },
);

test(
  'checkTrace accepts a manual-only case without a spec',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problems = check({
      cases: [
        makeCase({ spec: null, tags: ['@regression', '@manual', '@p3', '@manual-only', '@shop'] }),
      ],
      specs: new Map(),
    });

    expect(problems).toEqual([]);
  },
);

test(
  'checkTrace accepts a case automated in the Postman collection',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const postman = 'postman/torra.postman_collection.json';
    const present = check({
      cases: [makeCase({ id: 'TC-TORRA-260', spec: postman })],
      specs: new Map(),
      collectionIds: ['TC-TORRA-260'],
    });
    const missing = check({
      cases: [makeCase({ id: 'TC-TORRA-260', spec: postman })],
      specs: new Map(),
      collectionIds: [],
    });

    expect(present).toEqual([]);
    expect(missing).toEqual([`TC-TORRA-260 has no test in ${postman}`]);
  },
);

test(
  'renderMatrix lists basis, case, title, technique, tags and spec per row',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const matrix = renderMatrix([
      makeCase({ id: 'TC-TORRA-031', title: 'Second', spec: null }),
      makeCase(),
    ]);

    expect(matrix.split('\n')).toEqual([
      '| Basis | Case | Title | Technique | Tags | Spec |',
      '| --- | --- | --- | --- | --- | --- |',
      '| V10-SHOP-01 | TC-TORRA-030 | The shop lists seven coffees | Equivalence partitioning | @smoke @e2e @p0 @automated @shop | tests/ui/shop.spec.ts |',
      '| V10-SHOP-01 | TC-TORRA-031 | Second | Equivalence partitioning | @smoke @e2e @p0 @automated @shop | manual-only |',
    ]);
  },
);
