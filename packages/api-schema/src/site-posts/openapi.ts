import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import z from "zod";
import { apiErrorSchema } from "../openapi/api-error.js";
import "../patch-zod.js";
import {
  sitePostCategoriesResponseSchema,
  sitePostSchema,
  sitePostsQuerySchema,
  sitePostsResponseSchema,
} from "./schemas.js";

const siteKeySecurity = [{ SiteApiKeyAuth: [] }];

export function registerSitePostsIntegratorPaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/v1/site/posts",
    summary: "List the published blog posts of the Site",
    description:
      "Read with a Site API key on your server. Only posts that are published and whose publish " +
      "date has arrived are returned or counted, newest publish date first. Drafts and future-dated " +
      "posts never appear. Each item leaves out the body: read one post to get it. Pass `category` " +
      "with a category slug to list only that category. A slug that matches no category, or one with " +
      "no published posts, returns an empty page.",
    tags: ["Integrator", "Site posts"],
    security: siteKeySecurity,
    request: { query: sitePostsQuerySchema },
    responses: {
      "200": {
        description: "A page of published posts and the total number of published posts",
        content: { "application/json": { schema: sitePostsResponseSchema } },
      },
      "401": {
        description: "Missing or invalid Site API key",
        content: { "application/json": { schema: apiErrorSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/v1/site/post-categories",
    summary: "List the blog post categories that have a published post",
    description:
      "Read with a Site API key on your server, ordered by name. A category is listed only when at " +
      "least one of its posts is published and due, and `post_count` counts only those posts. " +
      "Empty categories, and categories whose posts are all drafts or not yet due, are not " +
      "returned. The slug never changes, so use it in URLs and as the `category` filter.",
    tags: ["Integrator", "Site posts"],
    security: siteKeySecurity,
    responses: {
      "200": {
        description: "The categories that have a published post",
        content: { "application/json": { schema: sitePostCategoriesResponseSchema } },
      },
      "401": {
        description: "Missing or invalid Site API key",
        content: { "application/json": { schema: apiErrorSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/v1/site/posts/{slug}",
    summary: "Get a published blog post by slug",
    description:
      "A post that is a draft, is not due yet, was unpublished, belongs to another Site, or does " +
      "not exist answers 404.",
    tags: ["Integrator", "Site posts"],
    security: siteKeySecurity,
    request: { params: z.object({ slug: z.string() }) },
    responses: {
      "200": {
        description: "The post, including its HTML body",
        content: { "application/json": { schema: sitePostSchema } },
      },
      "401": {
        description: "Missing or invalid Site API key",
        content: { "application/json": { schema: apiErrorSchema } },
      },
      "404": {
        description: "No published post with this slug",
        content: { "application/json": { schema: apiErrorSchema } },
      },
    },
  });
}
