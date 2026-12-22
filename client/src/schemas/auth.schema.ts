
import { z } from 'zod';

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Unesite ispravnu email adresu.'),

  username: z
    .string()
    .trim()
    .min(3, 'Korisničko ime mora imati najmanje 3 karaktera.')
    .max(30, 'Korisničko ime može imati najviše 30 karaktera.')
    .regex(
      /^[a-zA-Z0-9_]+$/,
      'Dozvoljena su samo slova, brojevi i donja crta.',
    ),

  displayName: z
    .string()
    .trim()
    .min(2, 'Ime mora imati najmanje 2 karaktera.')
    .max(50, 'Ime može imati najviše 50 karaktera.'),

  password: z
    .string()
    .min(12, 'Lozinka mora imati najmanje 12 karaktera.')
    .max(128, 'Lozinka može imati najviše 128 karaktera.'),

  confirmPassword: z
    .string()
    .min(1, 'Potvrdite lozinku.'),
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: 'Lozinke se ne poklapaju.',
    path: ['confirmPassword'],
  },
);

export type RegisterFormData = z.infer<typeof registerSchema>;


export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Unesite ispravnu email adresu.'),

  password: z
    .string()
    .min(1, 'Unesite lozinku.')
    .max(128, 'Neispravna lozinka.'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
