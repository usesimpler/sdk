export type TeamTenantScope = {
  kind: "team";
  teamId: string;
};

export type SiteTenantScope = {
  kind: "site";
};

export type TenantScope = TeamTenantScope | SiteTenantScope;

export function teamTenant(teamId: string): TeamTenantScope {
  return { kind: "team", teamId };
}

export function siteTenant(): SiteTenantScope {
  return { kind: "site" };
}
