---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Add blog post categories to the Site surface. `forSite(key).postCategories.list()` reads the categories that have a published post, ordered by name, each with its `post_count`. `forSite(key).posts.list({ category })` lists only one category's posts by slug, and every post now has a `category` (`{ name, slug }` or `null`). An unknown category slug returns an empty page. The client is read only. The public OpenAPI document now describes `GET /v1/site/post-categories` and the `category` query on `GET /v1/site/posts`.
