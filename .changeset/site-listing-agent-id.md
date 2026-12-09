---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Add an agent filter to Site listings. Each `list_agent` and `co_list_agent` now carries an opaque, per-Site `agent_id` (it is not a team-member id and differs for the same agent on another Site). `forSite(key).listings.list({ assigned_agent_id })` returns only that agent's listings, as list or co-list agent, inside the Site's included stages. An id that matches no agent returns an empty list. Calling `list()` with no argument is unchanged. `agent_id` is optional in the schema, so a client on this version still parses responses from an API that does not send it, and an older API ignores the filter. The public OpenAPI document describes `agent_id` and the `assigned_agent_id` query on `GET /v1/listings`, and the Site surface contract checks the filter when the API sends `agent_id`.
