import { z } from 'zod';

export const MARKETPLACE_ROLES = ['buyer', 'seller', 'fund_investor', 'fund_raiser'];

const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required.').email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const registerSchema = z
  .object({
    role: z.enum(MARKETPLACE_ROLES, {
      errorMap: () => ({ message: 'Please select your role.' }),
    }),
    accountType: z.enum(['individual', 'company']),
    companyName: z.string().trim().optional().default(''),
    firstName: z
      .string()
      .trim()
      .min(2, 'First name must be at least 2 characters.')
      .max(60, 'First name is too long.')
      .regex(NAME_REGEX, 'First name can only contain letters.'),
    lastName: z
      .string()
      .trim()
      .min(1, 'Last name is required.')
      .max(60, 'Last name is too long.')
      .regex(NAME_REGEX, 'Last name can only contain letters.'),
    email: z.string().trim().min(1, 'Email is required.').email('Please enter a valid email address.'),
    phoneNumber: z
      .string()
      .trim()
      .min(1, 'Phone number is required.')
      .regex(PHONE_REGEX, 'Enter a valid phone number (7–15 digits).'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Za-z]/, 'Password must include at least one letter.')
      .regex(/[0-9]/, 'Password must include at least one number.'),
    agreedTerms: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const isSellerSide = data.role === 'seller' || data.role === 'fund_raiser';
    const isCompanyRequired = isSellerSide || data.accountType === 'company';

    if (isCompanyRequired && data.companyName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['companyName'],
        message: 'Company / organization name is required.',
      });
    }
  });

export function mapZodErrors(zodError) {
  const fieldErrors = {};
  for (const issue of zodError.issues || []) {
    const key = issue.path?.[0];
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
