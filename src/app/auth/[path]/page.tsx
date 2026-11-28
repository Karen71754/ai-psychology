import { AuthScreen } from "./AuthScreen";

export const dynamicParams = false;

export function generateStaticParams() {
  return ["sign-in", "sign-up", "forgot-password", "reset-password", "callback", "sign-out", "two-factor"].map((path) => ({ path }));
}

export default async function AuthPage({ params }: { params: Promise<{ path: string }> }) {
  const { path } = await params;
  return <AuthScreen path={path} />;
}
