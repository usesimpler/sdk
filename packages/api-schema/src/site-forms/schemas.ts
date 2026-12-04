import "../patch-zod.js";
import z from "zod";

export const siteFormFieldTypeSchema = z
  .enum(["text", "textarea", "email", "phone", "multiple_choice", "checkboxes"])
  .openapi("SiteFormFieldType");

/** A field as an integrator sees it: addressed by `key`, with no internal ids. */
export const siteFormFieldSchema = z
  .object({
    key: z.string(),
    label: z.string(),
    description: z.string().nullable(),
    type: siteFormFieldTypeSchema,
    required: z.boolean(),
    options: z.array(z.string()).optional(),
  })
  .openapi("SiteFormField");

/** An enabled form of the Site. `public_id` is what a visitor's browser submits to. */
export const siteFormSchema = z
  .object({
    public_id: z.string(),
    name: z.string(),
    fields: z.array(siteFormFieldSchema),
  })
  .openapi("SiteForm");

export const siteFormsResponseSchema = z
  .object({ data: z.array(siteFormSchema) })
  .openapi("SiteFormsResponse");

/**
 * Body of a visitor's submission. `values` is keyed by each field's `key`: a string for most
 * fields, an array of strings for `checkboxes`. `company` is a hidden decoy field and must be
 * left empty for real visitors.
 */
export const siteFormSubmissionBodySchema = z
  .object({
    values: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
    company: z.string().optional(),
  })
  .openapi("SiteFormSubmissionBody");

export const siteFormSubmissionAcceptedSchema = z
  .object({ ok: z.literal(true) })
  .openapi("SiteFormSubmissionAccepted");

export const siteFormSubmissionInvalidSchema = z
  .object({
    error: z.string(),
    errors: z.array(z.object({ field: z.string(), message: z.string() })),
  })
  .openapi("SiteFormSubmissionInvalid");

export type SiteFormFieldType = z.infer<typeof siteFormFieldTypeSchema>;
export type SiteFormField = z.infer<typeof siteFormFieldSchema>;
export type SiteForm = z.infer<typeof siteFormSchema>;
export type SiteFormsResponse = z.infer<typeof siteFormsResponseSchema>;
export type SiteFormSubmissionBody = z.infer<typeof siteFormSubmissionBodySchema>;
