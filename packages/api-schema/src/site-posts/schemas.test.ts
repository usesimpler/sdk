import { describe, expect, it } from "vitest";
import {
  sitePostCategoriesResponseSchema,
  sitePostSchema,
  sitePostsQuerySchema,
  sitePostsResponseSchema,
} from "./schemas.js";

const listItem = {
  id: "6f1c8a0e-3b7d-4a52-9d44-1c2d3e4f5a60",
  title: "Spring market update",
  slug: "spring-market-update",
  excerpt: "Prices are up and inventory is tight.",
  cover_image_url: "https://example-bucket.s3.us-east-1.amazonaws.com/org/sites/site/images/0b7e.webp",
  seo_title: null,
  seo_description: "What spring means for buyers.",
  published_at: "2026-04-02T14:00:00.000Z",
  author: {
    first_name: "Ada",
    last_name: "Lovelace",
    photo_url: "https://example-bucket.s3.us-east-1.amazonaws.com/org/team-members/a.webp",
  },
  category: { name: "Market updates", slug: "market-updates" },
};

describe("Site post category schemas", () => {
  it("parses the categories that have a published post", () => {
    const parsed = sitePostCategoriesResponseSchema.parse([
      { name: "Buying tips", slug: "buying-tips", post_count: 4 },
      { name: "Market updates", slug: "market-updates", post_count: 11 },
    ]);
    expect(parsed.map((c) => c.slug)).toEqual(["buying-tips", "market-updates"]);
  });

  it("rejects a category with no count, and does not expose an id", () => {
    expect(sitePostCategoriesResponseSchema.safeParse([{ name: "x", slug: "x" }]).success).toBe(
      false,
    );
    const parsed = sitePostCategoriesResponseSchema.parse([
      { name: "x", slug: "x", post_count: 1, id: "secret" },
    ]);
    expect(parsed[0]).not.toHaveProperty("id");
  });

  it("puts a category, or null, on a post list item", () => {
    expect(sitePostsResponseSchema.parse({ data: [listItem], total: 1 }).data[0]?.category).toEqual({
      name: "Market updates",
      slug: "market-updates",
    });
    expect(
      sitePostsResponseSchema.parse({ data: [{ ...listItem, category: null }], total: 1 }).data[0]
        ?.category,
    ).toBeNull();
  });

  it("accepts a category slug in the query", () => {
    expect(sitePostsQuerySchema.parse({ category: "market-updates", page: "2" })).toEqual({
      category: "market-updates",
      page: 2,
    });
  });
});

describe("Site post schemas", () => {
  it("parses a page of published posts with the total", () => {
    const parsed = sitePostsResponseSchema.parse({ data: [listItem], total: 23 });
    expect(parsed.total).toBe(23);
    expect(parsed.data[0]?.author?.first_name).toBe("Ada");
  });

  it("allows a post with no author, cover, excerpt, or SEO fields", () => {
    const parsed = sitePostsResponseSchema.parse({
      data: [
        {
          ...listItem,
          excerpt: null,
          cover_image_url: null,
          seo_title: null,
          seo_description: null,
          author: null,
        },
      ],
      total: 1,
    });
    expect(parsed.data[0]?.author).toBeNull();
  });

  it("parses one post with its body and updated time", () => {
    const parsed = sitePostSchema.parse({
      ...listItem,
      body: "<h2>Prices</h2><p>Up.</p>",
      updated_at: "2026-04-03T09:12:00.000Z",
    });
    expect(parsed.body).toBe("<h2>Prices</h2><p>Up.</p>");
  });

  it("requires a publish date, because only published posts are returned", () => {
    const { published_at: _omit, ...withoutDate } = listItem;
    expect(() => sitePostsResponseSchema.parse({ data: [withoutDate], total: 1 })).toThrow();
    expect(() =>
      sitePostsResponseSchema.parse({ data: [{ ...listItem, published_at: null }], total: 1 }),
    ).toThrow();
  });

  it("does not describe anything a Site API key must not see", () => {
    const keys = Object.keys(sitePostSchema.shape);
    for (const key of keys) {
      expect(key).not.toMatch(/email|phone|member|membership|site_id|status|created_at/);
    }
    expect(Object.keys(sitePostSchema.shape.author.unwrap().shape).sort()).toEqual([
      "first_name",
      "last_name",
      "photo_url",
    ]);
  });

  it("limits the list query to a page of at most 100", () => {
    expect(sitePostsQuerySchema.parse({ page: "2", limit: "25" })).toEqual({ page: 2, limit: 25 });
    expect(sitePostsQuerySchema.parse({})).toEqual({});
    expect(() => sitePostsQuerySchema.parse({ limit: "101" })).toThrow();
    expect(() => sitePostsQuerySchema.parse({ page: "0" })).toThrow();
  });
});
