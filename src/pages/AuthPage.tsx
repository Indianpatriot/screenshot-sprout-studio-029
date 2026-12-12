import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthBrand } from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";

interface AuthPageProps {
  mode: "login" | "register";
}

export function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === "register";
  const { user, isLoading, login, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate({ to: "/" });
  }, [navigate, user]);

  if (user) {
    return null;
  }

  function validate(): string | null {
    if (isRegister && name.trim().length < 2) return "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter a valid email address.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    return null;
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    try {
      if (isRegister) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
      toast.success(isRegister ? "Your account is ready." : "Welcome back.");
      navigate({ to: "/" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not complete your request.");
    }
  }

  return (
    <main className="flex min-h-screen bg-slate-950">
      <section className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/80 p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-32 top-20 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="absolute -bottom-32 left-12 h-96 w-96 rounded-full bg-orange-500/15 blur-3xl" />
        <AuthBrand />
        <div className="relative max-w-lg pb-10">
          <p className="mb-6 text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
            Make more of the moment
          </p>
          <h1 className="text-5xl font-bold leading-[1.08] tracking-[-0.04em] text-white xl:text-6xl">
            The best nights start with a simple yes.
          </h1>
          <p className="mt-7 max-w-md text-lg leading-8 text-slate-300">
            Discover the experiences worth showing up for, from sold-out stages to ideas that move
            culture forward.
          </p>
          <div className="mt-10 flex items-center gap-8 text-sm text-slate-400">
            <span>
              <strong className="block text-2xl text-white">120+</strong>live experiences
            </span>
            <span>
              <strong className="block text-2xl text-white">4.9/5</strong>guest rating
            </span>
          </div>
        </div>
        <p className="relative text-xs text-slate-500">Your next story is waiting.</p>
      </section>
      <section className="flex w-full items-center justify-center bg-white px-5 py-12 sm:px-10 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <div className="inline-flex rounded-xl bg-slate-950 p-2 text-white">
              <AuthBrand />
            </div>
          </div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-amber-600">
            {isRegister ? "Join Passage" : "Welcome back"}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            {isRegister ? "Create your account" : "Sign in to continue"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            {isRegister
              ? "Save your favorite events and keep every booking in one place."
              : "Your next memorable experience is only a few clicks away."}
          </p>
          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">Full name</span>
                <span className="relative block">
                  <UserRound
                    className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm text-slate-950 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100"
                    placeholder="Ananya Verma"
                  />
                </span>
              </label>
            )}
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Email address</span>
              <span className="relative block">
                <Mail
                  className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm text-slate-950 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100"
                  placeholder="you@example.com"
                />
              </span>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Password</span>
              <span className="relative block">
                <LockKeyhole
                  className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm text-slate-950 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100"
                  placeholder="At least 8 characters"
                />
              </span>
            </label>
            {error && (
              <p
                className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                role="alert"
              >
                {error}
              </p>
            )}
            <button
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60"
            >
              {isLoading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
          <p className="mt-8 text-center text-sm text-slate-500">
            {isRegister ? "Already have an account?" : "New to Passage?"}{" "}
            <Link
              to={isRegister ? "/login" : "/register"}
              className="font-bold text-slate-950 underline decoration-amber-400 decoration-2 underline-offset-4"
            >
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
