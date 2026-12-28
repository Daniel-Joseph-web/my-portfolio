import type { Metadata } from "next";
import { AuthForm } from "@/components/admin/AuthForm";

export const metadata: Metadata = { title: "Sign in · Portfolio Studio", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ message?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { message } = await searchParams;
  return <AuthForm message={message} />;
}
