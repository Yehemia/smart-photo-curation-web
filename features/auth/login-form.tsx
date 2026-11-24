"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeSlash, SignIn, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/auth-provider";
import { ApiClientError } from "@/lib/api-client";
import { env } from "@/lib/env";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginErrors {
  email?: string;
  password?: string;
  form?: string;
}

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const nextErrors: LoginErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = "Masukkan alamat email akun kamu.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Format email belum valid (contoh: nama@studio.com).";
    }

    if (!password) {
      nextErrors.password = "Masukkan password akun kamu.";
    }

    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await login({ email: trimmedEmail, password });
      router.replace("/dashboard");
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Gagal memproses login. Coba lagi beberapa saat.";
      setErrors({ form: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="gap-1.5">
        <CardTitle className="font-display text-xl font-semibold">
          <h1>Masuk ke Workspace SPCA</h1>
        </CardTitle>
        <CardDescription>
          Kelola sesi pemotretan, tinjau deteksi ekspresi wajah, dan seleksi
          foto yang siap diekspor.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit}
          method="POST"
          noValidate
          className="flex flex-col gap-5"
        >
          {errors.form ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-status-reject-border bg-status-reject-surface p-3 text-sm text-status-reject"
            >
              <WarningCircle
                className="mt-0.5 size-4 shrink-0"
                weight="bold"
                aria-hidden="true"
              />
              <span>{errors.form}</span>
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              ref={emailRef}
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              required
              placeholder="nama@studio.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errors.email || errors.form) {
                  setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
            />
            {errors.email ? (
              <p
                id="login-email-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-status-reject"
              >
                <WarningCircle
                  className="size-3.5 shrink-0"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>{errors.email}</span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="login-password">Password</Label>
            <div className="relative flex items-center">
              <Input
                ref={passwordRef}
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                placeholder="Masukkan password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errors.password || errors.form) {
                    setErrors((prev) => ({
                      ...prev,
                      password: undefined,
                      form: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                className="pr-12"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                className="absolute right-1 min-h-9 min-w-9"
              >
                {showPassword ? (
                  <EyeSlash className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>
            {errors.password ? (
              <p
                id="login-password-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-status-reject"
              >
                <WarningCircle
                  className="size-3.5 shrink-0"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>{errors.password}</span>
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="highlight"
            disabled={submitting}
            className="w-full"
          >
            <SignIn weight="bold" aria-hidden="true" />
            <span>{submitting ? "Memeriksa sesi..." : "Masuk"}</span>
          </Button>

          {env.isDemoMode ? (
            <p className="rounded-md border border-border bg-muted px-3 py-2 text-xs text-muted-foreground">
              Mode simulasi lokal aktif: masukkan email dan password apa saja
              untuk menguji alur workspace tanpa backend.
            </p>
          ) : null}
        </form>
      </CardContent>

      <CardFooter className="justify-between text-sm text-muted-foreground">
        <span>Belum punya akun?</span>
        <Link
          href="/register"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Daftar akun baru
        </Link>
      </CardFooter>
    </Card>
  );
}
