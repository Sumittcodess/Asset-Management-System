import React from 'react'
import { z } from 'zod';

const signInSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(7, "Password must be at least 7 characters")
});

export type SignFormType = z.infer<typeof signInSchema>;

export default signInSchema;
