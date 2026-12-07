export const BB_LIST_PAGE_LIMIT = 500;

export async function listAllPages<T>(fetchPage: (page: { limit: number; offset: number }) => Promise<readonly T[]>): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += BB_LIST_PAGE_LIMIT) {
    const page = await fetchPage({ limit: BB_LIST_PAGE_LIMIT, offset });
    rows.push(...page);
    if (page.length < BB_LIST_PAGE_LIMIT) return rows;
  }
}
