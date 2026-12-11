# Changelog

`@usesimpler/api-schema` and `@usesimpler/sdk-core` version in lockstep. Each package also gets a changelog when Changesets publishes a release.

## Support window

While the API is on 0.x, the current and previous minor are supported. A changelog deprecation notice is published before a minor is dropped. After 1.0, each major is supported for at least 12 months.

## Deprecations

- Dropped support for 0.5 without the usual advance notice. Site listings now include `video_url`, `tour_video_url` and `virtual_tour_url`, and 0.5 rejects listing fields it does not know: `listings.list()` returns no listings and `listings.get()` throws. Upgrade to 0.6.
- Dropped support for 0.4 without the usual advance notice. Site listings now carry an opaque `agent_id` on each `list_agent` and `co_list_agent` so a listing list can be filtered by agent, and 0.4 rejects agent fields it does not know: `listings.list()` returns no listings and `listings.get()` throws. Upgrade to 0.5.
- Dropped support for 0.3 without the usual advance notice, for the same reason: 0.3 rejects the new `agent_id`, so `listings.list()` returns no listings and `listings.get()` throws. Upgrade to 0.5.
- Dropped support for 0.2 without the usual advance notice. Site listings now include home details (bedrooms, bathrooms, living area, lot, and tax), and 0.2 rejects listing fields it does not know: `listings.list()` returns no listings and `listings.get()` throws. Upgrade to 0.3.
- Dropped support for 0.1 without the usual advance notice, for the same reason: 0.1 rejects the new home details fields, so `listings.list()` returns no listings and `listings.get()` throws. Upgrade to 0.3.
- Dropped support for 0.0. `0.0.0` was a placeholder published before the Site surface. Use 0.1 or later. 0.2.0 adds `forSite(key).forms.list()`.
