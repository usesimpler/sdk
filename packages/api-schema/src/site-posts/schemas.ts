import "../patch-zod.js";
import z from "zod";

/** The author as an integrator sees them: name and photo only. */
export const sitePostAuthorSchema = z
  .object({
    first_name: z.string(),
    last_name: z.string(),
    photo_url: z.string().nullable(),
  })
  .openapi("SitePostAuthor");

/** The category a Post is in, as an integrator sees it: name and slug only. */
export const sitePostCategorySchema = z
  .object({
    name: z.string(),
    /** Never changes, even if the realtor renames the category. Use it in your URLs and filters. */
    slug: z.string(),
  })
  .openapi("SitePostCategory");

/** A category that has at least one published Post, with how many it has. */
export const sitePostCategoryListItemSchema = sitePostCategorySchema
  .extend({
    post_count: z.number().int(),
  })
  .openapi("SitePostCategoryListItem");

/** Categories that have a published Post, ordered by name. */
export const sitePostCategoriesResponseSchema = z
  .array(sitePostCategoryListItemSchema)
  .openapi("SitePostCategoriesResponse");

/** A published Post in a list: everything but the body. */
export const sitePostListItemSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    slug: z.string(),
    excerpt: z.string().nullable(),
    cover_image_url: z.string().nullable(),
    seo_title: z.string().nullable(),
    seo_description: z.string().nullable(),
    published_at: z.string(),
    /** `null` when the Post has no author, or its author is no longer on the team. */
    author: sitePostAuthorSchema.nullable(),
    /** `null` when the Post has no category. */
    category: sitePostCategorySchema.nullable(),
  })
  .openapi("SitePostListItem");

/**
 * One published Post. `body` is HTML, cleaned when the realtor saves it: formatting, links, and
 * images uploaded to the Site, with no scripts, event handlers, `style`, or `class`.
 */
export const sitePostSchema = sitePostListItemSchema
  .extend({
    body: z.string(),
    updated_at: z.string(),
  })
  .openapi("SitePost");

/** A page of published Posts, newest publish date first. `total` counts every published Post. */
export const sitePostsResponseSchema = z
  .object({
    data: z.array(sitePostListItemSchema),
    total: z.number().int(),
  })
  .openapi("SitePostsResponse");

/**
 * `limit` defaults to 10 and is capped at 100. `category` is a category slug: only that category's
 * Posts are returned and counted. A slug that matches nothing returns an empty page, not an error.
 */
export const sitePostsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    category: z.string().optional(),
  })
  .openapi("SitePostsQuery");

export type SitePostAuthor = z.infer<typeof sitePostAuthorSchema>;
export type SitePostCategory = z.infer<typeof sitePostCategorySchema>;
export type SitePostCategoryListItem = z.infer<typeof sitePostCategoryListItemSchema>;
export type SitePostListItem = z.infer<typeof sitePostListItemSchema>;
export type SitePost = z.infer<typeof sitePostSchema>;
export type SitePostCategoriesResponse = z.infer<typeof sitePostCategoriesResponseSchema>;
export type SitePostsResponse = z.infer<typeof sitePostsResponseSchema>;
export type SitePostsQuery = z.infer<typeof sitePostsQuerySchema>;
