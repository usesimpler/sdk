import type {
  ListingMediaItem,
  PageNode,
  PageWithSections,
  PublicSite,
  SiteForm,
  SiteFormsResponse,
  SiteListing,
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

/** Site API key listings: narrow body, plus media. */
export function createSiteListingsResource(transport: Transport): {
  list: () => Promise<SiteListing[]>;
  get: (id: string) => Promise<SiteListing>;
  listMedia: (id: string) => Promise<ListingMediaItem[]>;
} {
  return {
    async list(): Promise<SiteListing[]> {
      const raw = await transport.request<unknown>("/listings");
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
