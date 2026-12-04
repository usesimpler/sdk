---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Add Site forms to the Site surface. `forSite(key).forms.list()` reads a Site's enabled forms and their fields. The public OpenAPI document now also describes `GET /v1/site/forms` and the credential-free `POST /v1/public/site-forms/{publicId}/submissions`, which a visitor's browser calls directly. The client has no submit method on purpose, so a Site API key never goes into a browser.
