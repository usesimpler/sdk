import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import z from "zod";
import { apiErrorSchema } from "../openapi/api-error.js";
import "../patch-zod.js";
import { listingMediaItemSchema } from "./media.js";
import {
  siteListingSchema,
  siteListingsQuerySchema,
  siteListListingsResponseSchema,
} from "./site-listing.js";

const siteListingBody =
  "Address, price, description, dates, Stage name, and each agent's name, phone, photo, and opaque per-Site agent_id. Omits seller, seller contact id, Meta campaign ids, org id, team id, accepted Offer, agent email, and agent member ids.";

const siteNoIncludedStagesResponse = {
  description:
    "The Site has no included stages, so it cannot serve listings. Add at least one stage to the Site's included stages in Simpler.",
  content: {
    "application/json": {
      schema: apiErrorSchema,
    },
  },
};

const listListingsResponses = {
  "200": {
    description: `Site API key listing list. ${siteListingBody}`,
    content: {
      "application/json": {
        schema: siteListListingsResponseSchema,
      },
    },
  },
  "409": siteNoIncludedStagesResponse,
};

/** Site surface listing routes. */
export function registerListingsIntegratorPaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/v1/listings",
    summary: "List listings for a Site API key",
    description:
      "Pass assigned_agent_id (an agent_id from a listing) to return only that agent's listings, as list or co-list agent. An id that matches no agent returns an empty list. Pass q to search by address: every word must appear in the listing's street address, street number, street name, unit number, city, state or province, or postal code, ignoring case and accents (a postal code also matches without its space). Blank q means no filter; q over 100 characters returns 400. Both filters can be combined.",
    tags: ["Integrator", "Listings"],
    security: [{ SiteApiKeyAuth: [] }],
    request: {
      query: siteListingsQuerySchema,
    },
    responses: listListingsResponses,
  });

  registry.registerPath({
    method: "get",
    path: "/v1/listings/{id}",
    summary: "Get a listing for a Site API key",
    tags: ["Integrator", "Listings"],
    security: [{ SiteApiKeyAuth: [] }],
    request: {
      params: z.object({ id: z.string() }),
    },
    responses: {
      "200": {
        description: `Public listing. ${siteListingBody}`,
        content: {
          "application/json": {
            schema: siteListingSchema,
          },
        },
      },
      "404": {
        description: "Not found",
        content: {
          "application/json": {
            schema: apiErrorSchema,
          },
        },
      },
      "409": siteNoIncludedStagesResponse,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/v1/listings/{id}/media",
    summary: "Listing media for a Site API key",
    tags: ["Integrator", "Listings"],
    security: [{ SiteApiKeyAuth: [] }],
    request: {
      params: z.object({ id: z.string() }),
    },
    responses: {
      "200": {
        description: "Listing media items",
        content: {
          "application/json": {
            schema: z.array(listingMediaItemSchema),
          },
        },
      },
      "409": siteNoIncludedStagesResponse,
    },
  });
}
