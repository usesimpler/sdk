---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Remove `forOrg` and the `OrgTenantScope` type. A team is the only tenant, so use `forTeam(teamId)`; a team's id is the same as its organization id. `forOrg` exposed no resources, and `forSite` is unchanged.
