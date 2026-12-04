# @usesimpler/sdk-core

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
