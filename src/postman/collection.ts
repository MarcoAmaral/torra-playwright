interface Node {
  item?: unknown;
  request?: { method?: unknown; url?: unknown };
}

function pathOf(url: unknown): string {
  if (typeof url === 'string') {
    return (
      url
        .replace(/^\{\{[^}]*\}\}/, '')
        .replace(/^https?:\/\/[^/]+/, '')
        .split('?')[0] ?? ''
    );
  }
  const path = (url as { path?: unknown } | undefined)?.path;
  return Array.isArray(path) ? `/${path.map(String).join('/')}` : '';
}

// Every request as "METHOD /path", with path variables written as :name, sorted.
export function requestKeys(collection: unknown): string[] {
  const keys: string[] = [];
  const walk = (items: unknown): void => {
    if (!Array.isArray(items)) return;
    for (const node of items as Node[]) {
      if (node.item) walk(node.item);
      if (node.request) {
        keys.push(`${String(node.request.method).toUpperCase()} ${pathOf(node.request.url)}`);
      }
    }
  };
  walk((collection as Node).item);
  return keys.sort();
}

export function collectionDrift(local: unknown, live: unknown): string[] {
  const have = new Set(requestKeys(local));
  const now = new Set(requestKeys(live));
  return [
    ...[...now]
      .filter((key) => !have.has(key))
      .map((key) => `Torra's Postman collection adds ${key}`),
    ...[...have]
      .filter((key) => !now.has(key))
      .map((key) => `Torra's Postman collection no longer has ${key}`),
  ];
}
