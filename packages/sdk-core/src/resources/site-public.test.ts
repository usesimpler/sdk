import { afterEach, describe, expect, it, vi } from "vitest";
import { createSimplerClient } from "../create-client.js";

describe("forSite", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the Site API key as Bearer and does not add team or org tenant", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: "site-1", slug: "acme", title: "Acme", listing_scope: "all" }),
      url: "http://api.test/v1/site",
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: "session-token" },
    });
    await client.forSite("site_abc123secret").site.get();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://api.test/v1/site");
    expect(url).not.toContain("team_id=");
    expect(url).not.toContain("org_slug=");
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer site_abc123secret");
    expect(headers["X-Team-Id"]).toBeUndefined();
  });

  it("loads a Page by slug", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: "p1",
        slug: "home",
        title: "Home",
        sections: [],
      }),
      url: "http://api.test/v1/pages/home",
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: null },
    });
    const page = await client.forSite("site_abc").pages.getBySlug("home");
    expect(page).toMatchObject({ slug: "home" });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/v1/pages/home");
  });

  it("lists listings without a stage, sort, or page parameter", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: [], total: 0 }),
      url: "http://api.test/v1/listings",
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: "session-token" },
    });
    await client.forSite("site_abc123secret").listings.list();

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://api.test/v1/listings");
  });

  describe("listings by agent", () => {
    const ada = { agent_id: "ag_7Kq2xM9pAbCd", first_name: "Ada", last_name: "Lovelace" };

    function listingsClient(body: unknown) {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => body,
        url: "http://api.test/v1/listings",
      });
      vi.stubGlobal("fetch", fetchMock);
      const client = createSimplerClient({
        apiBase: "http://api.test",
        auth: { type: "oauth", accessToken: null },
      });
      return { fetchMock, listings: client.forSite("site_abc").listings };
    }

    it("sends only assigned_agent_id when filtering by agent", async () => {
      const { fetchMock, listings } = listingsClient({ data: [], total: 0 });
      await listings.list({ assigned_agent_id: "ag_7Kq2xM9pAbCd" });
      expect(fetchMock.mock.calls[0]?.[0]).toBe(
        "http://api.test/v1/listings?assigned_agent_id=ag_7Kq2xM9pAbCd",
      );
    });

    it("adds nothing for no query, an empty query, or a blank agent id", async () => {
      const { fetchMock, listings } = listingsClient({ data: [], total: 0 });
      await listings.list();
      await listings.list({});
      await listings.list({ assigned_agent_id: "" });
      for (const call of fetchMock.mock.calls) {
        expect(call[0]).toBe("http://api.test/v1/listings");
      }
    });

    it("sends q when searching by address, encoded", async () => {
      const { fetchMock, listings } = listingsClient({ data: [], total: 0 });
      await listings.list({ q: "123 Main St, #4" });
      expect(fetchMock.mock.calls[0]?.[0]).toBe(
        "http://api.test/v1/listings?q=123+Main+St%2C+%234",
      );
    });

    it("sends q with the agent filter", async () => {
      const { fetchMock, listings } = listingsClient({ data: [], total: 0 });
      await listings.list({ assigned_agent_id: "ag_7Kq2xM9pAbCd", q: "main" });
      expect(fetchMock.mock.calls[0]?.[0]).toBe(
        "http://api.test/v1/listings?assigned_agent_id=ag_7Kq2xM9pAbCd&q=main",
      );
    });

    it("adds nothing for a blank q", async () => {
      const { fetchMock, listings } = listingsClient({ data: [], total: 0 });
      await listings.list({ q: "" });
      expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/v1/listings");
    });

    it("encodes the agent id", async () => {
      const { fetchMock, listings } = listingsClient({ data: [], total: 0 });
      await listings.list({ assigned_agent_id: "a b&c" });
      expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/v1/listings?assigned_agent_id=a+b%26c");
    });

    it("exposes agent_id on list and co-list agents so a filter can be built", async () => {
      const { listings } = listingsClient({
        data: [{ id: "listing-1", list_agent: ada, co_list_agent: { ...ada, agent_id: "ag_Zt41bWcRxYzA" } }],
        total: 1,
      });
      const [first] = await listings.list();
      expect(first?.list_agent?.agent_id).toBe("ag_7Kq2xM9pAbCd");
      expect(first?.co_list_agent?.agent_id).toBe("ag_Zt41bWcRxYzA");
    });

    it("returns what an API that ignores the filter returns, without throwing", async () => {
      const { listings } = listingsClient({
        data: [
          { id: "listing-1", list_agent: { first_name: "Ada", last_name: "Lovelace" } },
          { id: "listing-2" },
        ],
        total: 2,
      });
      const result = await listings.list({ assigned_agent_id: "ag_7Kq2xM9pAbCd" });
      expect(result.map((l) => l.id)).toEqual(["listing-1", "listing-2"]);
    });
  });

  it("reads the public listing body", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: [
          {
            id: "listing-1",
            street_address: "100 Listing St",
            list_price: 500_000,
            description: "Bright rooms",
            list_date: "2024-06-01T00:00:00.000Z",
            stage: { id: "stage-1", name: "Active" },
            list_agent: {
              first_name: "Ada",
              last_name: "Lovelace",
              phone: "416-555-0100",
              photo_url: "https://cdn.example/ada.jpg",
            },
          },
        ],
        total: 1,
      }),
      url: "http://api.test/v1/listings",
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: null },
    });
    const listings = await client.forSite("site_abc").listings.list();

    expect(listings).toEqual([
      {
        id: "listing-1",
        street_address: "100 Listing St",
        list_price: 500_000,
        description: "Bright rooms",
        list_date: "2024-06-01T00:00:00.000Z",
        stage: { id: "stage-1", name: "Active" },
        list_agent: {
          first_name: "Ada",
          last_name: "Lovelace",
          phone: "416-555-0100",
          photo_url: "https://cdn.example/ada.jpg",
        },
      },
    ]);
  });

  it("lists the Site's forms with the Site API key and unwraps the data envelope", async () => {
    const form = {
      public_id: "sf_ExampleFormId0000000000",
      name: "Enquiry",
      fields: [{ key: "name", label: "Name", description: null, type: "text", required: true }],
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: [form] }),
      url: "http://api.test/v1/site/forms",
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: "session-token" },
    });
    const forms = await client.forSite("site_abc123secret").forms.list();

    expect(forms).toEqual([form]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://api.test/v1/site/forms");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer site_abc123secret");
  });

  it("has no submit method, so a Site API key never goes into a visitor's browser", () => {
    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: "session-token" },
    });
    expect(Object.keys(client.forSite("site_abc").forms)).toEqual(["list"]);
  });

  describe("posts", () => {
    const item = {
      id: "p1",
      title: "Spring market update",
      slug: "spring-market-update",
      excerpt: null,
      cover_image_url: null,
      seo_title: null,
      seo_description: null,
      published_at: "2026-04-02T14:00:00.000Z",
      author: null,
    };

    function clientWith(body: unknown, url: string) {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => body,
        url,
      });
      vi.stubGlobal("fetch", fetchMock);
      const client = createSimplerClient({
        apiBase: "http://api.test",
        auth: { type: "oauth", accessToken: "session-token" },
      });
      return { fetchMock, posts: client.forSite("site_abc123secret").posts };
    }

    it("lists published posts with the Site API key, returning the page and total as sent", async () => {
      const { fetchMock, posts } = clientWith({ data: [item], total: 23 }, "http://api.test/v1/site/posts");
      const page = await posts.list();

      expect(page).toEqual({ data: [item], total: 23 });
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe("http://api.test/v1/site/posts");
      expect((init.headers as Record<string, string>).Authorization).toBe(
        "Bearer site_abc123secret",
      );
      expect((init.headers as Record<string, string>)["X-Team-Id"]).toBeUndefined();
    });

    it("passes page and limit, and only those", async () => {
      const { fetchMock, posts } = clientWith({ data: [], total: 0 }, "http://api.test/v1/site/posts");
      await posts.list({ page: 2, limit: 25 });
      expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/v1/site/posts?page=2&limit=25");

      await posts.list({ limit: 5 });
      expect(fetchMock.mock.calls[1]?.[0]).toBe("http://api.test/v1/site/posts?limit=5");
    });

    it("reads one post by slug, encoding the slug", async () => {
      const { fetchMock, posts } = clientWith(
        { ...item, body: "<p>x</p>", updated_at: "2026-04-03T00:00:00.000Z" },
        "http://api.test/v1/site/posts/a%2Fb",
      );
      const post = await posts.get("a/b");

      expect(post.body).toBe("<p>x</p>");
      expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/v1/site/posts/a%2Fb");
    });

    it("has no way to create, change, publish, or delete a post", () => {
      const client = createSimplerClient({
        apiBase: "http://api.test",
        auth: { type: "oauth", accessToken: "session-token" },
      });
      expect(Object.keys(client.forSite("site_abc").posts).sort()).toEqual(["get", "list"]);
    });
  });

  it("lists the post categories that have a published post", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ name: "Market updates", slug: "market-updates", post_count: 2 }],
      url: "http://api.test/v1/site/post-categories",
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: null },
    });
    const categories = await client.forSite("site_abc").postCategories.list();

    expect(categories).toEqual([{ name: "Market updates", slug: "market-updates", post_count: 2 }]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://api.test/v1/site/post-categories");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer site_abc");
  });

  it("filters posts by category slug, and adds nothing when no category is given", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: [], total: 0 }),
      url: "http://api.test/v1/site/posts",
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = createSimplerClient({
      apiBase: "http://api.test",
      auth: { type: "oauth", accessToken: null },
    });
    const posts = client.forSite("site_abc").posts;
    await posts.list({ category: "market-updates", page: 2 });
    await posts.list();

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://api.test/v1/site/posts?page=2&category=market-updates",
    );
    expect(fetchMock.mock.calls[1]?.[0]).toBe("http://api.test/v1/site/posts");
  });
});
