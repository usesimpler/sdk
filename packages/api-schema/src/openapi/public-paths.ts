/**
 * Paths on the public OpenAPI document.
 * Adding a path is a promotion onto the Integrator API surface.
 */
export const PUBLIC_OPENAPI_PATHS = [
  "/v1/listings",
  "/v1/listings/{id}",
  "/v1/listings/{id}/media",
  "/v1/pages",
  "/v1/pages/{slug}",
  "/v1/public/site-forms/{publicId}/submissions",
  "/v1/site",
  "/v1/site/forms",
  "/v1/site/post-categories",
  "/v1/site/posts",
  "/v1/site/posts/{slug}",
] as const;
