import { z } from "zod";

export const UserFormValidation = z.object({
    name: z.string()
    .min(2,"Username must be at least 2 characters long" )
    .max(50,"Username cannot exceed 50 characters" ),
    email: z.string().email("Invalid email address"),
    phone: z.string().regex(/^\+[1-9]\d{6,14}$|^[1-9]\d{6,14}$/, "Invalid phone number"),
    birthDate: z.date().optional(),
    gender: z.string().optional()
});

export const RegisterFormValidation = z.object({
    birthDate: z.date().optional(),
    gender: z.string().optional()
});