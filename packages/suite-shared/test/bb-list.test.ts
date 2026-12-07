import { describe, expect, it } from "bun:test";
import { BB_LIST_PAGE_LIMIT, listAllPages } from "../src/bb-list";

function source(total: number) {
  const rows = Array.from({ length: total }, (_, index) => index);
  const pages: { limit: number; offset: number }[] = [];
  const fetchPage = async (page: { limit: number; offset: number }) => {
    pages.push(page);
    return rows.slice(page.offset, page.offset + page.limit);
  };
  return { rows, pages, fetchPage };
}

describe("listAllPages", () => {
  it("caps every page at the BB list maximum", () => {
    expect(BB_LIST_PAGE_LIMIT).toBe(500);
  });

  it("returns nothing for an empty list after one request", async () => {
    const s = source(0);
    expect(await listAllPages(s.fetchPage)).toEqual([]);
    expect(s.pages).toEqual([{ limit: 500, offset: 0 }]);
  });

  it("stops after a short first page", async () => {
    const s = source(7);
    expect(await listAllPages(s.fetchPage)).toEqual(s.rows);
    expect(s.pages).toEqual([{ limit: 500, offset: 0 }]);
  });

  it("asks once more when a page comes back exactly full and stops on the empty one", async () => {
    const s = source(500);
    expect(await listAllPages(s.fetchPage)).toEqual(s.rows);
    expect(s.pages).toEqual([
      { limit: 500, offset: 0 },
      { limit: 500, offset: 500 },
    ]);
  });

  it("walks every page of a long list in order", async () => {
    const s = source(1003);
    expect(await listAllPages(s.fetchPage)).toEqual(s.rows);
    expect(s.pages).toEqual([
      { limit: 500, offset: 0 },
      { limit: 500, offset: 500 },
      { limit: 500, offset: 1000 },
    ]);
  });

  it("passes a failed page through to the caller", async () => {
    await expect(listAllPages(async () => Promise.reject(new Error("list failed")))).rejects.toThrow("list failed");
  });
});
