import { describe, expect, it } from "vitest";
import {
  siteFormsResponseSchema,
  siteFormSubmissionAcceptedSchema,
  siteFormSubmissionBodySchema,
  siteFormSubmissionInvalidSchema,
} from "./schemas.js";

describe("Site form schemas", () => {
  it("parses the forms a Site API key reads", () => {
    const parsed = siteFormsResponseSchema.parse({
      data: [
        {
          public_id: "sf_ExampleFormId0000000000",
          name: "Enquiry",
          fields: [
            { key: "name", label: "Name", description: null, type: "text", required: true },
            {
              key: "interested_in",
              label: "Interested in",
              description: "Pick one",
              type: "multiple_choice",
              required: true,
              options: ["Buying", "Selling", "Renting"],
            },
            {
              key: "how_can_we_help",
              label: "How can we help?",
              description: null,
              type: "textarea",
              required: false,
            },
          ],
        },
      ],
    });
    expect(parsed.data[0]?.fields).toHaveLength(3);
    expect(parsed.data[0]?.fields[1]?.options).toEqual(["Buying", "Selling", "Renting"]);
  });

  it("rejects a field type the API does not offer", () => {
    expect(() =>
      siteFormsResponseSchema.parse({
        data: [
          {
            public_id: "sf_x",
            name: "F",
            fields: [{ key: "a", label: "A", description: null, type: "file", required: true }],
          },
        ],
      }),
    ).toThrow();
  });

  it("accepts a submission with strings, checkbox arrays, and the decoy field", () => {
    expect(
      siteFormSubmissionBodySchema.parse({
        values: { name: "Ada", topics: ["a", "b"] },
        company: "",
      }),
    ).toEqual({ values: { name: "Ada", topics: ["a", "b"] }, company: "" });
    expect(() => siteFormSubmissionBodySchema.parse({ values: { name: 1 } })).toThrow();
    expect(() => siteFormSubmissionBodySchema.parse({})).toThrow();
  });

  it("describes the accepted and invalid responses", () => {
    expect(siteFormSubmissionAcceptedSchema.parse({ ok: true })).toEqual({ ok: true });
    expect(() => siteFormSubmissionAcceptedSchema.parse({ ok: false })).toThrow();
    expect(
      siteFormSubmissionInvalidSchema.parse({
        error: "Invalid submission.",
        errors: [{ field: "email", message: "must be a valid email address." }],
      }).errors[0]?.field,
    ).toBe("email");
  });
});
