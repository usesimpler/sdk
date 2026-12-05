---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Add Site posts to the Site surface. `forSite(key).posts.list({ page, limit })` reads a page of the Site's published blog posts, newest publish date first and without bodies, with the total. `forSite(key).posts.get(slug)` reads one post with its HTML body. Drafts and posts whose publish date has not arrived are never returned. The client is read only. The public OpenAPI document now describes `GET /v1/site/posts` and `GET /v1/site/posts/{slug}`.
