import { z } from "zod";


export const createOrganizationSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(3, "Organization name must contain at least 3 characters")
      .max(100, "Organization name cannot exceed 100 characters"),

    email: z
      .string()
      .trim()
      .email("Invalid organization email")
      .optional(),

    website: z
      .string()
      .url("Invalid website URL")
      .optional(),

    industry: z
      .string()
      .trim()
      .max(100)
      .optional(),
  }).strict(),
});

export const updateOrganizationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),

    website: z
      .string()
      .trim()
      .url("Please enter a valid website URL")
      .optional(),

    logo: z
      .string()
      .trim()
      .url("Please enter a valid logo URL")
      .optional(),

    industry: z.string().trim().max(100).optional(),

    settings: z
      .object({
        timezone: z.string().optional(),
        language: z.string().optional(),
      })
      .strict()
      .optional(),
  }).strict().refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  ),

  params: z.object({
    organizationId: z.string().min(1),
  }),
});