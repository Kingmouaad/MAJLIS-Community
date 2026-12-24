"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { AuthForm, type AuthField } from "./auth-form";

const FIELDS: AuthField[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

export function SignInForm() {
  return (
    <AuthForm
      title="Welcome back"
      fields={FIELDS}
      action="Sign in"
      submit={({ email, password }) => authClient.signIn.email({ email, password })}
    >
      <p>New here? <Link href="/sign-up" className="text-accent underline underline-offset-3">Create an account</Link></p>
      <p className="mt-2 text-xs">This demo sends no email, so a forgotten password cannot be reset.</p>
    </AuthForm>
  );
}
