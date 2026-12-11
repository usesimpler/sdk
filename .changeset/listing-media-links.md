---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Site listings include three media links: `video_url` (the listing's main video, for example on YouTube), `tour_video_url` (a recorded walkthrough video of the home), and `virtual_tour_url` (an interactive 3D or virtual tour, for example Matterport or iGuide). Each is `string | null`, and each is a link rather than embed code.

Earlier clients parse Site listings strictly, so once the API sends these fields, `listings.list()` on the previous minor returns no listings and `listings.get()` throws. Upgrade to the new minor.
