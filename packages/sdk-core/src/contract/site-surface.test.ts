import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import {
  listingMediaItemSchema,
  pageTreeSchema,
  pageWithSectionsSchema,
  publicSiteSchema,
  siteListingSchema,
} from "@usesimpler/api-schema";
import { afterEach, describe, expect, it } from "vitest";
import { createSimplerClient } from "../create-client.js";
import { runSiteSurfaceContract, siteSurfaceParsers } from "./site-surface.js";

function fixture(name: string): unknown {
  return JSON.parse(
    readFileSync(new URL(`../../../api-schema/fixtures/${name}`, import.meta.url), "utf8"),
  );
}

const listings = fixture("site-listings.json") as { data: { id: string }[] };
const listing = listings.data[0];
const AGENT_ID = "ag_7Kq2xM9pAbCd";

const schemas = siteSurfaceParsers({
  publicSiteSchema,
  pageTreeSchema,
  pageWithSectionsSchema,
  siteListingSchema,
  listingMediaItemSchema,
});

async function serve(routes: Record<string, unknown>): Promise<{
  apiBase: string;
  close: () => Promise<void>;
}> {
  const server = createServer((req, res) => {
    const body = routes[req.url ?? ""];
    if (body === undefined) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "Not found." }));
      return;
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address() as AddressInfo;
  return {
    apiBase: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

function happyRoutes(): Record<string, unknown> {
  return {
    "/v1/site": fixture("public-site.json"),
    "/v1/pages": fixture("page-tree.json"),
    "/v1/pages/home": fixture("page-with-sections.json"),
    "/v1/listings": listings,
    [`/v1/listings?assigned_agent_id=${AGENT_ID}`]: listings,
    [`/v1/listings/${listing?.id}`]: listing,
    [`/v1/listings/${listing?.id}/media`]: fixture("listing-media.json"),
  };
}

describe("Site surface contract", () => {
  let close: (() => Promise<void>) | undefined;

  afterEach(async () => {
    await close?.();
    close = undefined;
  });

  it("accepts Site branding, Pages, Listings, and media from a live API", async () => {
    const server = await serve(happyRoutes());
    close = server.close;

    await runSiteSurfaceContract({
      apiBase: server.apiBase,
      siteApiKey: "site_test",
      createClient: createSimplerClient,
      schemas,
    });
  });

  it("fails when the Site branding response drops a required field", async () => {
    const site = fixture("public-site.json") as Record<string, unknown>;
    delete site.slug;
    const server = await serve({ ...happyRoutes(), "/v1/site": site });
    close = server.close;

    await expect(
      runSiteSurfaceContract({
        apiBase: server.apiBase,
        siteApiKey: "site_test",
        createClient: createSimplerClient,
        schemas,
      }),
    ).rejects.toThrow();
  });

  it("fails when the agent filter returns a listing without that agent", async () => {
    const other = { ...listing, id: "listing-2", list_agent: { first_name: "Sam", last_name: "O" } };
    const server = await serve({
      ...happyRoutes(),
      [`/v1/listings?assigned_agent_id=${AGENT_ID}`]: { data: [listing, other], total: 2 },
    });
    close = server.close;

    await expect(
      runSiteSurfaceContract({
        apiBase: server.apiBase,
        siteApiKey: "site_test",
        createClient: createSimplerClient,
        schemas,
      }),
    ).rejects.toThrow(/without that agent/);
  });

  describe("address search", () => {
    const located = { ...listing, city: "Toronto" };
    const locatedList = { data: [located], total: 1 };

    function searchRoutes(searchResult: unknown): Record<string, unknown> {
      return {
        ...happyRoutes(),
        "/v1/listings": locatedList,
        [`/v1/listings?assigned_agent_id=${AGENT_ID}`]: locatedList,
        "/v1/listings?q=Toronto": searchResult,
      };
    }

    async function run(routes: Record<string, unknown>): Promise<void> {
      const server = await serve(routes);
      close = server.close;
      await runSiteSurfaceContract({
        apiBase: server.apiBase,
        siteApiKey: "site_test",
        createClient: createSimplerClient,
        schemas,
      });
    }

    it("accepts a search by the listing's city that returns it", async () => {
      await run(searchRoutes(locatedList));
    });

    it("fails when the search drops the listing at that address", async () => {
      await expect(run(searchRoutes({ data: [], total: 0 }))).rejects.toThrow(
        /Address search dropped/,
      );
    });

    it("fails when the search returns a listing outside the Site", async () => {
      const stranger = { ...located, id: "listing-elsewhere" };
      await expect(
        run(searchRoutes({ data: [located, stranger], total: 2 })),
      ).rejects.toThrow(/outside the Site/);
    });
  });

  it("fails when the agent filter drops a listing the agent is on", async () => {
    const server = await serve({
      ...happyRoutes(),
      [`/v1/listings?assigned_agent_id=${AGENT_ID}`]: { data: [], total: 0 },
    });
    close = server.close;

    await expect(
      runSiteSurfaceContract({
        apiBase: server.apiBase,
        siteApiKey: "site_test",
        createClient: createSimplerClient,
        schemas,
      }),
    ).rejects.toThrow(/dropped a listing/);
  });

  it("skips the agent filter check against an API that sends no agent_id", async () => {
    const bare = {
      data: [{ ...listing, list_agent: { first_name: "Ada", last_name: "Lovelace" } }],
      total: 1,
    };
    const server = await serve({ ...happyRoutes(), "/v1/listings": bare });
    close = server.close;

    await runSiteSurfaceContract({
      apiBase: server.apiBase,
      siteApiKey: "site_test",
      createClient: createSimplerClient,
      schemas,
    });
  });

  it("fails when a Listing body includes the seller", async () => {
    const broken = {
      data: [{ ...listing, seller: { contact_id: "seller-1" } }],
      total: 1,
    };
    const server = await serve({ ...happyRoutes(), "/v1/listings": broken });
    close = server.close;

    await expect(
      runSiteSurfaceContract({
        apiBase: server.apiBase,
        siteApiKey: "site_test",
        createClient: createSimplerClient,
        schemas,
      }),
    ).rejects.toThrow(/no listings/);
  });
});
