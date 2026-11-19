import { z } from "zod";

const email = z.string().trim().min(1, "Informe seu e-mail").email("Informe um e-mail válido").max(255);
const password = z
  .string()
  .min(8, "A senha deve ter pelo menos 8 caracteres")
  .max(72, "A senha deve ter no máximo 72 caracteres");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Informe sua senha"),
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Informe seu nome").max(120),
    shopName: z.string().trim().min(2, "Informe o nome da oficina").max(120),
    email,
    phone: z.string().refine((v) => v.replace(/\D/g, "").length >= 10, "Informe um telefone com DDD"),
    password,
    confirm: z.string(),
    terms: z.literal(true, { errorMap: () => ({ message: "É preciso aceitar os termos para continuar" }) }),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "As senhas não conferem" });

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({ password, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "As senhas não conferem" });

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type ResetValues = z.infer<typeof resetSchema>;
