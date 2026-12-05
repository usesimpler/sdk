# Simpler SDK

Public source of truth for the **Integrator schema package** (`@usesimpler/api-schema`) and the **Simpler API client** (`@usesimpler/sdk-core`).

Integrators install the client from npmjs.com. No token is required. The schema package is a dependency of the client; integrators do not install or import it themselves.

```sh
npm install @usesimpler/sdk-core
```

`forSite` takes a Site API key and reads Site branding, Pages, the Site's published blog posts, the Site's enabled forms, and Listings with their media. `forTeam` and `forOrg` ship in the same client and expose no resources.

## Site posts

Read a Site's published blog posts on your server with the Site API key:

```ts
const site = simpler.forSite(process.env.SITE_API_KEY);

// A page of posts, newest publish date first, without bodies. `limit` defaults to 10 and is capped at 100.
const { data, total } = await site.posts.list({ page: 1, limit: 10 });

// One post by slug, with its HTML body. Throws SimplerApiError with status 404 if it is not published.
const post = await site.posts.get("spring-market-update");
```

Group posts with categories. `postCategories.list()` returns only the categories that have a published post, so you can use it as a menu:

```ts
// [{ name: "Market updates", slug: "market-updates", post_count: 11 }, ...]
const categories = await site.postCategories.list();

// One category's posts. An unknown slug returns an empty page, not an error.
const { data } = await site.posts.list({ category: "market-updates" });
```

Each post has a `category` (`{ name, slug }`, or `null`). The slug never changes when the realtor renames a category, so key on it, not the name.

Only posts that are published and whose publish date has arrived are returned or counted. Drafts and future-dated posts never appear. `body` is HTML that Simpler cleans when the realtor saves it (formatting, links, and images uploaded to the Site; no scripts, `style`, or `class`), so you can render it directly and style it yourself. `author` is a name and photo, or `null`. The client is read only: posts are written in Simpler.

## Site forms

Read a Site's enabled forms on your server with the Site API key:

```ts
const forms = await simpler.forSite(process.env.SITE_API_KEY).forms.list();
// [{ public_id: "sf_...", name: "Enquiry", fields: [{ key: "email", type: "email", required: true, ... }] }]
```

Render the form with your own markup, then submit from the visitor's browser with a plain `fetch`. The submit endpoint takes no credentials, so never send a Site API key from the browser. This is why the client has no submit method.

```ts
await fetch(`${apiBase}/v1/public/site-forms/${publicId}/submissions`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ values: { name, email }, company: "" }), // keyed by field `key`; `company` is a decoy and stays empty
});
```

`201` means accepted. `400` lists each invalid field by key, `403` means the origin is not allowed for the form, `404` means an unknown or disabled form, and `429` means slow down. See `openapi/public-openapi.json`.

## Public OpenAPI document

[`openapi/public-openapi.json`](openapi/public-openapi.json) is generated from the integrator schemas. A path is added only when a resource is promoted onto the Integrator API surface.

## Support window

While the API is on 0.x, the current and previous minor are supported. A changelog deprecation notice is published before a minor is dropped. After 1.0, each major is supported for at least 12 months.

A minor or major leaves that window only after a line in [CHANGELOG.md](CHANGELOG.md) such as `Dropped support for 0.2.` or `Dropped support for 1.x.`

## Site surface contract

`@usesimpler/sdk-core` ships a contract suite for the Site surface. Point it at a running API and a Site API key. The suite reads Site branding, Pages, Listings, and listing media through `forSite`, and fails when a response no longer matches that version's schemas.

```sh
SIMPLER_API_BASE=http://127.0.0.1:4000 SITE_API_KEY=site_... npx site-surface-contract
```

## Releases

`@usesimpler/api-schema` and `@usesimpler/sdk-core` version in lockstep with [Changesets](.changeset/config.json). Merging the version pull request publishes both packages to npmjs.com with provenance. Every merge to `main` also publishes a canary under the `canary` dist-tag:

```sh
npm install @usesimpler/sdk-core@canary
```

Publishing authenticates with GitHub Actions OIDC through an npm trusted publisher on each package. There is no npm token in CI. Provenance is generated for those public publishes.

## Licence

[MIT](LICENSE). Integrators can ship the client inside proprietary applications.

## Report a vulnerability

Use a [private security advisory](https://github.com/usesimpler/sdk/security/advisories/new). See [SECURITY.md](SECURITY.md). Do not open a public issue for a security report.

## Issues

- SDK bug — the client or the schema package
- API issue — behaviour of the Integrator API surface
- Resource promotion request — ask for a resource on the Site surface or the Team integration surface

Maintainers follow [TRIAGE.md](TRIAGE.md) when a report needs server-side work.

## Pull requests

Every pull request needs a review from a maintainer in [CODEOWNERS](.github/CODEOWNERS) before it merges.

This repository's history starts here. Do not import commits from any other repository.
