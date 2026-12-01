import { z } from 'zod';
import { ProfileSchema } from './profileSchema.js';

export const PASSWORD_RULES = [
    {
        key: 'min',
        message: 'Validation.passwordMin',
        test: (value: string) => value.length >= 8,
    },
    {
        key: 'uppercase',
        message: 'Validation.passwordUppercase',
        test: (value: string) => /[A-Z]/.test(value),
    },
    {
        key: 'special',
        message: 'Validation.passwordSpecial',
        test: (value: string) => /[^a-zA-Z0-9]/.test(value),
    },
] as const;

const NewPasswordSchema = PASSWORD_RULES.reduce<z.ZodString>(
    (schema, rule) => schema.refine(rule.test, rule.message),
    z.string()
);

export const RegisterPayloadSchema = z.object({
    email: z.email('Validation.invalidEmail'),
    password: NewPasswordSchema,
    firstName: ProfileSchema.shape.firstName,
    lastName: ProfileSchema.shape.lastName,
    termsAccepted: z.boolean().refine((val) => val === true, 'Validation.termsRequired'),
});

export const RegisterSchema = RegisterPayloadSchema.extend({
    passwordAgain: z.string().min(8, 'Validation.passwordMin'),
}).refine((data) => data.password === data.passwordAgain, {
    message: 'Validation.passwordDontMatch',
    path: ['passwordAgain'],
});

export const LoginSchema = z.object({
    email: z.email('Validation.invalidEmail'),
    password: z.string().min(1, 'Validation.passwordHaveToBeFilled'),
});

export const ChangePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, 'Validation.passwordHaveToBeFilled'),
        newPassword: NewPasswordSchema,
        newPasswordAgain: z.string().min(8, 'Validation.passwordMin'),
    })
    .refine((data) => data.newPassword === data.newPasswordAgain, {
        message: 'Validation.passwordDontMatch',
        path: ['newPasswordAgain'],
    });

export const ForgotPasswordSchema = z.object({
    email: z.email('Validation.invalidEmail'),
    lang: z.enum(['cs-CZ', 'en']),
});

export const ResetPasswordPayloadSchema = z.object({
    token: z.string().min(1, 'Validation.tokenRequired'),
    newPassword: NewPasswordSchema,
});

export const ResetPasswordSchema = ResetPasswordPayloadSchema.omit({ token: true })
    .extend({
        newPasswordAgain: z.string().min(8, 'Validation.passwordMin'),
    })
    .refine((data) => data.newPassword === data.newPasswordAgain, {
        message: 'Validation.passwordDontMatch',
        path: ['newPasswordAgain'],
    });

export type RegisterData = z.infer<typeof RegisterSchema>;
export type LoginData = z.infer<typeof LoginSchema>;
export type ChangePasswordData = z.infer<typeof ChangePasswordSchema>;
export type ForgotPasswordData = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordData = z.infer<typeof ResetPasswordSchema>;
export type ResetPasswordPayloadData = z.infer<typeof ResetPasswordPayloadSchema>;
