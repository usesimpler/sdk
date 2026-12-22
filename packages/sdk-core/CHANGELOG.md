# @usesimpler/sdk-core

## 0.8.0

### Minor Changes

- 2ffb8df: Remove `forOrg` and the `OrgTenantScope` type. A team is the only tenant, so use `forTeam(teamId)`; a team's id is the same as its organization id. `forOrg` exposed no resources, and `forSite` is unchanged.

### Patch Changes

- Updated dependencies [2ffb8df]
  - @usesimpler/api-schema@0.8.0

## 0.7.0

### Minor Changes

- 1192a57: Add an address search to Site listings. `forSite(key).listings.list({ q })` returns only listings whose address contains every word of `q`, across `street_address`, `street_number`, `street_name`, `unit_number`, `city`, `state_or_province`, and `postal_code`, ignoring case and accents. A postal code also matches without its space. A blank `q` means no filter, a `q` over 100 characters is rejected, and `q` combines with `assigned_agent_id`. Calling `list()` without `q` is unchanged. An API that predates the search ignores `q` and returns every listing. The public OpenAPI document describes the `q` query on `GET /v1/listings`, and the Site surface contract checks that a search by a listing's city returns it and nothing outside the Site.

### Patch Changes

- Updated dependencies [1192a57]
  - @usesimpler/api-schema@0.7.0

## 0.6.0

### Minor Changes

- d896cd0: Site listings include three media links: `video_url` (the listing's main video, for example on YouTube), `tour_video_url` (a recorded walkthrough video of the home), and `virtual_tour_url` (an interactive 3D or virtual tour, for example Matterport or iGuide). Each is `string | null`, and each is a link rather than embed code.

  Earlier clients parse Site listings strictly, so once the API sends these fields, `listings.list()` on the previous minor returns no listings and `listings.get()` throws. Upgrade to the new minor.

### Patch Changes

- Updated dependencies [d896cd0]
  - @usesimpler/api-schema@0.6.0

## 0.5.0

### Minor Changes

- 6fe468e: Add an agent filter to Site listings. Each `list_agent` and `co_list_agent` now carries an opaque, per-Site `agent_id` (it is not a team-member id and differs for the same agent on another Site). `forSite(key).listings.list({ assigned_agent_id })` returns only that agent's listings, as list or co-list agent, inside the Site's included stages. An id that matches no agent returns an empty list. Calling `list()` with no argument is unchanged. `agent_id` is optional in the schema, so a client on this version still parses responses from an API that does not send it, and an older API ignores the filter. The public OpenAPI document describes `agent_id` and the `assigned_agent_id` query on `GET /v1/listings`, and the Site surface contract checks the filter when the API sends `agent_id`.

### Patch Changes

- Updated dependencies [6fe468e]
  - @usesimpler/api-schema@0.5.0

## 0.4.0

### Minor Changes

- 8c40975: Add blog post categories to the Site surface. `forSite(key).postCategories.list()` reads the categories that have a published post, ordered by name, each with its `post_count`. `forSite(key).posts.list({ category })` lists only one category's posts by slug, and every post now has a `category` (`{ name, slug }` or `null`). An unknown category slug returns an empty page. The client is read only. The public OpenAPI document now describes `GET /v1/site/post-categories` and the `category` query on `GET /v1/site/posts`.

### Patch Changes

- Updated dependencies [8c40975]
  - @usesimpler/api-schema@0.4.0

## 0.3.0

### Minor Changes

- 2412ab8: Site listings include home details: `property_type`, `bedrooms_above_grade`, `bedrooms_below_grade`, `bathrooms_full`, `bathrooms_partial`, `living_area` (square feet), `lot_size_dimensions`, `tax_annual_amount` (integer cents), and `tax_year`.

  Earlier clients parse Site listings strictly, so once the API sends these fields, `listings.list()` on 0.1 and 0.2 returns no listings and `listings.get()` throws. Upgrade to 0.3.

- 8fb22c9: Add Site posts to the Site surface. `forSite(key).posts.list({ page, limit })` reads a page of the Site's published blog posts, newest publish date first and without bodies, with the total. `forSite(key).posts.get(slug)` reads one post with its HTML body. Drafts and posts whose publish date has not arrived are never returned. The client is read only. The public OpenAPI document now describes `GET /v1/site/posts` and `GET /v1/site/posts/{slug}`.

### Patch Changes

- Updated dependencies [2412ab8]
- Updated dependencies [8fb22c9]
  - @usesimpler/api-schema@0.3.0

## 0.2.0

### Minor Changes

- 19ed358: Add Site forms to the Site surface. `forSite(key).forms.list()` reads a Site's enabled forms and their fields. The public OpenAPI document now also describes `GET /v1/site/forms` and the credential-free `POST /v1/public/site-forms/{publicId}/submissions`, which a visitor's browser calls directly. The client has no submit method on purpose, so a Site API key never goes into a browser.

### Patch Changes

- Updated dependencies [19ed358]
  - @usesimpler/api-schema@0.2.0

## 0.1.2

### Patch Changes

- 4b4a2c5: Document that Site listing `list_price` and `lease_amount` are integer cents.
- 55b29fd: Document the `409` Site listing reads return when the Site has no included stages, instead of an empty list or a `404`.
- Updated dependencies [4b4a2c5]
- Updated dependencies [55b29fd]
  - @usesimpler/api-schema@0.1.2

## 0.1.1

### Patch Changes

- 444e6e1: Ship a Site surface contract suite that runs against a live API.
  - @usesimpler/api-schema@0.1.1

## 0.1.0

### Minor Changes

- d8561e6: Initial public release of the Integrator schema package and the Simpler API client.

### Patch Changes

- Updated dependencies [d8561e6]
  - @usesimpler/api-schema@0.1.0
