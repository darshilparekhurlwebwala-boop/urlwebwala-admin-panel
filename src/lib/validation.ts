import { z } from "zod";

export const serviceFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  description: z.string().trim().min(1, "Description is required"),
  displayOrder: z.number().finite().min(0, "Display order must be zero or greater"),
});

export const projectFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  description: z.string().trim().min(1, "Description is required"),
  projectUrl: z.union([z.literal(""), z.string().trim().url("Enter a valid project URL")]),
});

export const clientFormSchema = z.object({
  name: z.string().trim().min(1, "Company name is required"),
  logoUrl: z.string().trim(),
  altText: z.string().trim().min(1, "Alt text is required"),
  link: z.string().trim().url("Enter a valid client link"),
  industry: z.string().trim().min(1, "Industry is required"),
  logoUrlRequired: z.boolean(),
}).superRefine((value, context) => {
  if (value.logoUrlRequired && !value.logoUrl) {
    context.addIssue({ code: "custom", path: ["logoUrl"], message: "Logo URL is required" });
  }
  if (value.logoUrl && !z.string().url().safeParse(value.logoUrl).success) {
    context.addIssue({ code: "custom", path: ["logoUrl"], message: "Enter a valid logo URL" });
  }
});

export const blogFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  authorName: z.string().trim().min(1, "Author name is required"),
  category: z.string().trim().min(1, "Category is required"),
  content: z.string().trim().min(1, "Content is required"),
  commentsCount: z.number().finite().min(0, "Comment count must be zero or greater"),
  socialLinks: z.object({
    twitter: z.union([z.literal(""), z.string().trim().url("Enter a valid Twitter URL")]),
    facebook: z.union([z.literal(""), z.string().trim().url("Enter a valid Facebook URL")]),
    pinterest: z.union([z.literal(""), z.string().trim().url("Enter a valid Pinterest URL")]),
    instagram: z.union([z.literal(""), z.string().trim().url("Enter a valid Instagram URL")]),
  }),
});

export const enquiryFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Enter a valid email"),
  subject: z.string().trim().min(1, "Subject is required"),
  phone: z.string().trim().min(1, "Phone number is required"),
  message: z.string().trim().min(1, "Message is required"),
});

export const authFormSchema = z.object({
  name: z.string().trim(),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
  requireName: z.boolean(),
}).superRefine((value, context) => {
  if (value.requireName && !value.name) {
    context.addIssue({ code: "custom", path: ["name"], message: "Please complete all required fields." });
  }
});

export function firstValidationMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the form fields";
}

export function validationFieldErrors(error: z.ZodError): Record<string, string> {
  return error.issues.reduce<Record<string, string>>((errors, issue) => {
    const key = String(issue.path[0] ?? "");
    if (key && !errors[key]) errors[key] = issue.message;
    return errors;
  }, {});
}
