import "../patch-zod.js";
import z from "zod";
import { listingStageSchema } from "./listing-stage.js";

/**
 * Agent on a Site API key listing: name, phone, photo when one is set, and an opaque `agent_id`.
 * The id is per Site, not a team-member id, and is what `assigned_agent_id` filters by.
 */
const siteListingAgentSchema = z
  .object({
    agent_id: z.string().optional(),
    first_name: z.string(),
    last_name: z.string(),
    phone: z.string().nullable().optional(),
    photo_url: z.string().optional(),
  })
  .strict()
  .openapi("SiteListingAgent");

const siteLinkedContactSchema = z
  .object({
    contact_id: z.string(),
    relationship_type: z.string(),
    sort_order: z.number(),
    first_name: z.string(),
    last_name: z.string(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
  })
  .openapi("SiteListingLinkedContact");

const siteLinkedDealSchema = z
  .object({
    deal_id: z.string(),
    relationship_type: z.string(),
    sort_order: z.number(),
    name: z.string(),
    stage_name: z.string().nullable(),
    pipeline_name: z.string().nullable(),
    from_listing_fk: z.boolean(),
  })
  .openapi("SiteListingLinkedDeal");

const siteLinkedInstagramMediaSchema = z
  .object({
    id: z.string(),
    ig_media_id: z.string(),
    media_type: z.string().nullable(),
    permalink: z.string().nullable(),
    caption: z.string().nullable(),
    thumbnail_url: z.string().nullable(),
    posted_at: z.string().nullable(),
    created_at: z.string(),
    insights_latest: z.unknown().nullable(),
  })
  .openapi("SiteListingInstagramMedia");

/**
 * Listing body for a Site API key.
 * Address, home details, price, description, dates, and Stage stay.
 * Seller, campaign, org, team, accepted Offer, and agent email and member ids do not.
 */
export const siteListingSchema = z
  .object({
    id: z.string(),
    listing_type: z.enum(["sale", "lease"]).optional(),
    list_price: z
      .number()
      .nullable()
      .optional()
      .openapi({
        description: "Sale price in integer cents (for example, 79900000 is $799,000.00).",
      }),
    lease_amount: z
      .number()
      .nullable()
      .optional()
      .openapi({
        description:
          "Lease amount in integer cents per `lease_amount_frequency` period (for example, 240000 is $2,400.00).",
      }),
    lease_amount_frequency: z.string().nullable().optional(),
    list_date: z.string().nullable().optional(),
    expiry_date: z.string().nullable().optional(),
    modification_timestamp: z.string().nullable().optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
    description: z.string().nullable().optional(),
    stage_id: z.string().nullable().optional(),
    stage: listingStageSchema.nullable().optional(),
    street_address: z.string().nullable().optional(),
    street_number: z.string().nullable().optional(),
    street_name: z.string().nullable().optional(),
    unit_number: z.string().nullable().optional(),
    city: z.string().nullable().optional(),
    state_or_province: z.string().nullable().optional(),
    postal_code: z.string().nullable().optional(),
    country: z.string().nullable().optional(),
    county_or_parish: z.string().nullable().optional(),
    latitude: z.number().nullable().optional(),
    longitude: z.number().nullable().optional(),
    listing_id: z.string().nullable().optional(),
    property_type: z
      .string()
      .nullable()
      .optional()
      .openapi({ description: 'The agent\'s own wording, for example "Detached" or "Condo".' }),
    bedrooms_above_grade: z.number().int().nullable().optional(),
    bedrooms_below_grade: z
      .number()
      .int()
      .nullable()
      .optional()
      .openapi({ description: 'Basement bedrooms. 3 above and 1 below is often shown as "3+1".' }),
    bathrooms_full: z.number().int().nullable().optional(),
    bathrooms_partial: z
      .number()
      .int()
      .nullable()
      .optional()
      .openapi({ description: "Half and other partial bathrooms." }),
    living_area: z
      .number()
      .int()
      .nullable()
      .optional()
      .openapi({ description: "Finished living area in square feet." }),
    lot_size_dimensions: z
      .string()
      .nullable()
      .optional()
      .openapi({ description: 'Lot dimensions as written, for example "50 x 120 ft" or "1.3 acres".' }),
    tax_annual_amount: z
      .number()
      .int()
      .nullable()
      .optional()
      .openapi({
        description: "Annual property tax in integer cents (for example, 512345 is $5,123.45).",
      }),
    tax_year: z.number().int().nullable().optional(),
    video_url: z
      .string()
      .nullable()
      .optional()
      .openapi({
        description:
          "Link to the listing's video on a video site such as YouTube, as the agent entered it (for example, https://youtu.be/dQw4w9WgXcQ). Not an embed code.",
      }),
    tour_video_url: z
      .string()
      .nullable()
      .optional()
      .openapi({
        description:
          "Link to the listing's tour video, a recorded walkthrough of the home, as the agent entered it. Not the same as `video_url` (the listing's main video) or `virtual_tour_url` (an interactive 3D tour). Not an embed code.",
      }),
    virtual_tour_url: z
      .string()
      .nullable()
      .optional()
      .openapi({
        description:
          "Link to the listing's 3D or virtual tour, such as Matterport or iGuide, as the agent entered it. Not an embed code.",
      }),
    thumbnail_url: z.string().nullable().optional(),
    derived_stage_id: z.string().nullable().optional(),
    derived_stage: listingStageSchema.nullable().optional(),
    linked_contacts: z.array(siteLinkedContactSchema).optional(),
    linked_deals: z.array(siteLinkedDealSchema).optional(),
    linked_instagram_media: z.array(siteLinkedInstagramMediaSchema).optional(),
    list_agent: siteListingAgentSchema.optional(),
    co_list_agent: siteListingAgentSchema.optional(),
  })
  .strict()
  .openapi("SiteListing");

export const siteListListingsResponseSchema = z
  .object({
    data: z.array(siteListingSchema),
    total: z.number(),
  })
  .openapi("SiteListListingsResponse");

/**
 * Query for the Site API key listing list. `assigned_agent_id` is an `agent_id` read from a listing's
 * `list_agent` or `co_list_agent`. It returns only that agent's listings (list or co-list agent),
 * inside the Site's included stages. An id that matches no agent returns an empty list, not an error.
 *
 * `q` searches the listing address: every word must appear in `street_address`, `street_number`,
 * `street_name`, `unit_number`, `city`, `state_or_province`, or `postal_code`, ignoring case and
 * accents. A postal code also matches without its space. Blank means no filter; at most 100
 * characters. Both filters can be combined.
 */
export const siteListingsQuerySchema = z
  .object({
    assigned_agent_id: z.string().optional(),
    q: z.string().optional(),
  })
  .openapi("SiteListingsQuery");

export type SiteListing = z.infer<typeof siteListingSchema>;
export type SiteListingsQuery = z.infer<typeof siteListingsQuerySchema>;
export type SiteListListingsResponse = z.infer<typeof siteListListingsResponseSchema>;

/** Site API key list: `{ data, total }` of public listings. */
export function parseSiteListingsResponse(raw: unknown): SiteListing[] {
  const parsed = siteListListingsResponseSchema.safeParse(raw);
  if (!parsed.success) return [];
  return parsed.data.data;
}

export function parseSiteListing(raw: unknown): SiteListing {
  return siteListingSchema.parse(raw);
}
