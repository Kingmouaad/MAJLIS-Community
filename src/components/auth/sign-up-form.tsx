"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { MIN_PASSWORD } from "@/lib/limits";
import { AuthForm, type AuthField } from "./auth-form";

const FIELDS: AuthField[] = [
  { name: "name", label: "Name", autoComplete: "name" },
  {
    name: "handle",
    label: "Handle",
    autoComplete: "username",
    hint: "3 to 20 letters or numbers, with single dots or underscores between them.",
  },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    minLength: MIN_PASSWORD,
    hint: `At least ${MIN_PASSWORD} characters.`,
  },
];

export function SignUpForm() {
  return (
    <AuthForm
      title="Take a seat"
      fields={FIELDS}
      action="Create account"
      submit={({ name, handle, email, password }) => authClient.signUp.email({ name, handle, email, password })}
    >
      <p>Already a member? <Link href="/sign-in" className="text-accent underline underline-offset-3">Sign in</Link></p>
    </AuthForm>
  );
}
