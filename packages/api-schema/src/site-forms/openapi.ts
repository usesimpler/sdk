import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import z from "zod";
import { apiErrorSchema } from "../openapi/api-error.js";
import "../patch-zod.js";
import {
  siteFormsResponseSchema,
  siteFormSubmissionAcceptedSchema,
  siteFormSubmissionBodySchema,
  siteFormSubmissionInvalidSchema,
} from "./schemas.js";

const siteKeySecurity = [{ SiteApiKeyAuth: [] }];

export function registerSiteFormsIntegratorPaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/v1/site/forms",
    summary: "List the enabled forms of the Site",
    description:
      "Read with a Site API key on your server. Disabled forms are not listed, and neither are " +
      "recipients, allowed origins, or submissions.",
    tags: ["Integrator", "Site forms"],
    security: siteKeySecurity,
    responses: {
      "200": {
        description: "Enabled forms and their fields",
        content: { "application/json": { schema: siteFormsResponseSchema } },
      },
      "401": {
        description: "Missing or invalid Site API key",
        content: { "application/json": { schema: apiErrorSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/v1/public/site-forms/{publicId}/submissions",
    summary: "Submit a form from a visitor's browser",
    description:
      "Takes no credentials, so it is safe to call from the browser. Cross-origin requests are " +
      "limited to the form's allowed origins when it has any. Submissions are rate limited per " +
      "form and per client address.",
    tags: ["Integrator", "Site forms"],
    security: [],
    request: {
      params: z.object({ publicId: z.string() }),
      body: {
        required: true,
        content: { "application/json": { schema: siteFormSubmissionBodySchema } },
      },
    },
    responses: {
      "201": {
        description: "Submission accepted",
        content: { "application/json": { schema: siteFormSubmissionAcceptedSchema } },
      },
      "400": {
        description: "A value is missing or invalid. `errors` names each field by key",
        content: { "application/json": { schema: siteFormSubmissionInvalidSchema } },
      },
      "403": {
        description: "The request origin is not allowed to submit this form",
        content: { "application/json": { schema: apiErrorSchema } },
      },
      "404": {
        description: "Unknown form, a disabled form, or a malformed id",
        content: { "application/json": { schema: apiErrorSchema } },
      },
      "429": {
        description: "Too many submissions. Try again later",
        content: { "application/json": { schema: apiErrorSchema } },
      },
    },
  });
}
