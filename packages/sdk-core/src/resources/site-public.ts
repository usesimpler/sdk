import type {
  ListingMediaItem,
  PageNode,
  PageWithSections,
  PublicSite,
  SiteForm,
  SiteFormsResponse,
  SiteListing,
  SiteListingsQuery,
  SitePost,
  SitePostCategoriesResponse,
  SitePostsQuery,
  SitePostsResponse,
} from "@usesimpler/api-schema";
import { parseSiteListing, parseSiteListingsResponse } from "@usesimpler/api-schema/site-listing";
import type { createTransport } from "../transport.js";

type Transport = ReturnType<typeof createTransport>;

export function createSitePublicResource(transport: Transport) {
  return {
    async get(): Promise<PublicSite> {
      return transport.request<PublicSite>("/site");
    },
  };
}

export function createPublicPagesResource(transport: Transport) {
  return {
    async list(): Promise<PageNode[]> {
      return transport.request<PageNode[]>("/pages");
    },
    async getBySlug(slug: string): Promise<PageWithSections> {
      return transport.request<PageWithSections>(`/pages/${encodeURIComponent(slug)}`);
    },
  };
}

/** Site API key read of the Site's enabled forms. Visitors submit from the browser, not here. */
export function createSiteFormsResource(transport: Transport) {
  return {
    async list(): Promise<SiteForm[]> {
      const body = await transport.request<SiteFormsResponse>("/site/forms");
      return body.data;
    },
  };
}

/**
 * Site API key read of the Site's published blog posts. Read only: authoring happens in Simpler, so
 * there is no create, update, or delete here. Drafts and posts whose publish date has not arrived
 * are never returned.
 */
export function createSitePostsResource(transport: Transport) {
  return {
    /** A page of published posts, newest first, without bodies, and the total published. */
    async list(query?: SitePostsQuery): Promise<SitePostsResponse> {
      const params = new URLSearchParams();
      if (query?.page != null) params.set("page", String(query.page));
      if (query?.limit != null) params.set("limit", String(query.limit));
      if (query?.category) params.set("category", query.category);
      const qs = params.toString();
      return transport.request<SitePostsResponse>(`/site/posts${qs ? `?${qs}` : ""}`);
    },
    /** One published post by slug, with its HTML body. A 404 means it is not published. */
    async get(slug: string): Promise<SitePost> {
      return transport.request<SitePost>(`/site/posts/${encodeURIComponent(slug)}`);
    },
  };
}

/**
 * Site API key read of the blog post categories that have a published post. Read only: categories
 * are managed in Simpler, so there is no create, update, or delete here.
 */
export function createSitePostCategoriesResource(transport: Transport) {
  return {
    /** Categories with at least one published post, ordered by name, each with its post count. */
    async list(): Promise<SitePostCategoriesResponse> {
      return transport.request<SitePostCategoriesResponse>("/site/post-categories");
    },
  };
}

/** Site API key listings: narrow body, plus media. */
export function createSiteListingsResource(transport: Transport): {
  list: (query?: SiteListingsQuery) => Promise<SiteListing[]>;
  get: (id: string) => Promise<SiteListing>;
  listMedia: (id: string) => Promise<ListingMediaItem[]>;
} {
  return {
    /**
     * The Site's listings. Pass `assigned_agent_id` (an `agent_id` read from a listing's
     * `list_agent` or `co_list_agent`) to get only that agent's listings. An id that matches no
     * agent returns an empty array. Pass `q` to search by address: every word must appear in the
     * listing's street, unit, city, state or province, or postal code, ignoring case and accents.
     * Both filters can be combined. An API that predates a filter ignores it and returns all.
     */
    async list(query?: SiteListingsQuery): Promise<SiteListing[]> {
      const params = new URLSearchParams();
      if (query?.assigned_agent_id) params.set("assigned_agent_id", query.assigned_agent_id);
      if (query?.q) params.set("q", query.q);
      const qs = params.toString();
      const raw = await transport.request<unknown>(`/listings${qs ? `?${qs}` : ""}`);
      return parseSiteListingsResponse(raw);
    },
    async get(id: string): Promise<SiteListing> {
      const raw = await transport.request<unknown>(`/listings/${encodeURIComponent(id)}`);
      return parseSiteListing(raw);
    },
    async listMedia(id: string): Promise<ListingMediaItem[]> {
      return transport.request<ListingMediaItem[]>(`/listings/${encodeURIComponent(id)}/media`);
    },
  };
}
