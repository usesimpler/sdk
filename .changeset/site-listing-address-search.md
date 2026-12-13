---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Add an address search to Site listings. `forSite(key).listings.list({ q })` returns only listings whose address contains every word of `q`, across `street_address`, `street_number`, `street_name`, `unit_number`, `city`, `state_or_province`, and `postal_code`, ignoring case and accents. A postal code also matches without its space. A blank `q` means no filter, a `q` over 100 characters is rejected, and `q` combines with `assigned_agent_id`. Calling `list()` without `q` is unchanged. An API that predates the search ignores `q` and returns every listing. The public OpenAPI document describes the `q` query on `GET /v1/listings`, and the Site surface contract checks that a search by a listing's city returns it and nothing outside the Site.
