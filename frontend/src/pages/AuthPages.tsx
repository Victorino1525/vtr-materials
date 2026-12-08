import { asset } from "@/lib/asset";
import { Link } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import Seo from "@/components/Seo";

function Shell({ children, testId }: { children: React.ReactNode; testId: string }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white" data-testid={testId}>
      <Seo title="Staff sign-in | VTR NDT" description="Staff sign-in." noindex />
      <div className="hidden lg:flex relative isolate flex-col justify-end p-12 bg-vtr-black">
        <img src={asset("/img/hero.webp")} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-vtr-black via-vtr-black/60 to-transparent" />
        <p className="eyebrow text-sm text-vtr-bright">VTR NDT</p>
        <h1 className="mt-2 font-heading text-4xl font-bold uppercase text-white">Admin Dashboard</h1>
        <p className="mt-3 text-gray-300 max-w-md">Authorized staff only. Sign in to review quote requests, demo requests and customer messages.</p>
      </div>
      <div className="flex flex-col items-center justify-center p-6">
        <Link to="/" className="mb-8" data-testid="auth-home-link"><img src={asset("/img/vtr-logo.png")} alt="VTR logo" className="h-10 w-auto" /></Link>
        {children}
      </div>
    </div>
  );
}

export function SignInPage() {
  return (
    <Shell testId="sign-in-page">
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
    </Shell>
  );
}

export function SignUpPage() {
  return (
    <Shell testId="sign-up-page">
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
    </Shell>
  );
}
