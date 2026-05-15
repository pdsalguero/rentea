import { z } from "zod";

export const signInWithEmailSchema = z.object({
  email: z.email("Ingresá un email válido"),
});

export type SignInWithEmailInput = z.infer<typeof signInWithEmailSchema>;
