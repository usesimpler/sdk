---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Site listings include `video_url` and `virtual_tour_url`: links to the listing's video (for example YouTube) and to its 3D or virtual tour (for example Matterport or iGuide). Both are `string | null`, and both are links rather than embed code.

Earlier clients parse Site listings strictly, so once the API sends these fields, `listings.list()` on the previous minor returns no listings and `listings.get()` throws. Upgrade to the new minor.
