export interface TestCase {
  id: string;
  title: string;
  basis: string[];
  technique: string;
  tags: string[];
  /** The spec file or Postman collection that automates the case; null when manual-only. */
  spec: string | null;
  file: string;
}

export interface TraceInput {
  cases: TestCase[];
  basisIds: string[];
  specs: Map<string, string[]>;
  collectionIds: string[];
}

export const techniques = [
  'Equivalence partitioning',
  'Boundary value analysis',
  'Decision table',
  'State transition',
  'Error guessing',
  'Use case',
  'Checklist-based',
];

const tagGroups = [
  { name: 'suite', tags: ['@smoke', '@sanity', '@regression'] },
  { name: 'level', tags: ['@unit', '@integration', '@api', '@e2e', '@manual'] },
  { name: 'priority', tags: ['@p0', '@p1', '@p2', '@p3'] },
  { name: 'automation', tags: ['@automated', '@candidate', '@manual-only', '@deferred'] },
];

const featureTags = [
  '@shell',
  '@home',
  '@shop',
  '@coffee',
  '@contact',
  '@docs',
  '@sandbox',
  '@products',
  '@platform',
  '@a11y',
  '@visual',
  '@postman',
];

const collectionPath = 'postman/torra.postman_collection.json';

function basename(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

export function parseCases(markdown: string, file: string): TestCase[] {
  const cases: TestCase[] = [];
  const sections = markdown.split(/^(?=### TC-TORRA-\d{3} )/m);
  for (const section of sections) {
    const heading = /^### (TC-TORRA-\d{3}) (.+)$/m.exec(section);
    if (!heading || !section.startsWith('### ')) continue;
    const fields = new Map<string, string>();
    for (const [, label = '', value = ''] of section.matchAll(/^- \*\*([^:*]+):\*\* ?(.*)$/gm)) {
      fields.set(label, value.trim());
    }
    const spec = fields.get('Spec') ?? '';
    cases.push({
      id: heading[1] ?? '',
      title: (heading[2] ?? '').trim(),
      basis: (fields.get('Basis') ?? '').split(/[\s,]+/).filter(Boolean),
      technique: fields.get('Technique') ?? '',
      tags: (fields.get('Tags') ?? '').split(/\s+/).filter(Boolean),
      spec: spec.startsWith('manual-only') ? null : spec,
      file,
    });
  }
  return cases;
}

export function parseBasisIds(markdown: string): string[] {
  return [...markdown.matchAll(/^- \*\*(V\d+-[A-Z][A-Z0-9]*-\d+)\*\*/gm)].flatMap(
    (match) => match[1] ?? [],
  );
}

export function specCaseIds(source: string): string[] {
  const code = source
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n');
  const ids = [...code.matchAll(/\btest(?:\.\w+)?\(\s*['"`](TC-TORRA-\d{3})/g)].flatMap(
    (match) => match[1] ?? [],
  );
  return [...new Set(ids)];
}

export function collectionCaseIds(collection: unknown): string[] {
  const ids: string[] = [];
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      node.forEach(walk);
    } else if (typeof node === 'object' && node !== null) {
      const record = node as Record<string, unknown>;
      if (Array.isArray(record.event)) {
        for (const event of record.event as { script?: { exec?: unknown } }[]) {
          const exec = event.script?.exec;
          for (const line of Array.isArray(exec) ? exec : []) {
            const match = /pm\.test\(\s*['"`](TC-TORRA-\d{3})/.exec(String(line));
            if (match?.[1]) ids.push(match[1]);
          }
        }
      }
      Object.values(record).forEach(walk);
    }
  };
  walk(collection);
  return [...new Set(ids)];
}

function tagProblems(testCase: TestCase): string[] {
  const problems: string[] = [];
  for (const group of tagGroups) {
    const found = testCase.tags.filter((tag) => group.tags.includes(tag));
    if (found.length !== 1) problems.push(`${testCase.id} needs exactly one ${group.name} tag`);
  }
  if (!testCase.tags.some((tag) => featureTags.includes(tag))) {
    problems.push(`${testCase.id} needs a feature tag`);
  }
  return problems;
}

export function checkTrace(input: TraceInput): string[] {
  const { cases, basisIds, specs, collectionIds } = input;
  const problems: string[] = [];

  const byId = new Map<string, TestCase[]>();
  for (const testCase of cases) byId.set(testCase.id, [...(byId.get(testCase.id) ?? []), testCase]);
  for (const [id, defined] of byId) {
    if (defined.length > 1) {
      problems.push(`${id} is defined twice (${defined.map((c) => basename(c.file)).join(', ')})`);
    }
  }

  const cited = new Set<string>();
  for (const testCase of cases) {
    if (!techniques.includes(testCase.technique)) {
      problems.push(`${testCase.id} has an unknown technique: ${testCase.technique}`);
    }
    problems.push(...tagProblems(testCase));
    for (const id of testCase.basis) {
      cited.add(id);
      if (!basisIds.includes(id)) {
        problems.push(`${testCase.id} cites ${id}, which is not in the test basis`);
      }
    }
    if (testCase.spec !== null) {
      const ids = testCase.spec === collectionPath ? collectionIds : specs.get(testCase.spec);
      if (!ids?.includes(testCase.id)) {
        problems.push(`${testCase.id} has no test in ${testCase.spec}`);
      }
    }
  }

  for (const id of basisIds) {
    if (!cited.has(id)) problems.push(`${id} has no case`);
  }

  for (const [spec, ids] of specs) {
    for (const id of ids) {
      if (!byId.has(id)) problems.push(`${spec}: ${id} is not a case`);
    }
  }
  for (const id of collectionIds) {
    if (!byId.has(id)) problems.push(`${collectionPath}: ${id} is not a case`);
  }

  return problems;
}

function cell(text: string): string {
  return text.replaceAll('|', '\\|');
}

export function renderMatrix(cases: TestCase[]): string {
  const rows = [...cases]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((c) =>
      [c.basis.join(', '), c.id, c.title, c.technique, c.tags.join(' '), c.spec ?? 'manual-only']
        .map(cell)
        .join(' | '),
    )
    .map((row) => `| ${row} |`);
  return [
    '| Basis | Case | Title | Technique | Tags | Spec |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
  ].join('\n');
}
