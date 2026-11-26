"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EnvelopeSimple, LockKey, SignIn } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AuthErrorBanner,
  AuthFieldError,
  AuthInputIconField,
  AuthPasswordVisibilityToggle,
} from "@/features/auth/auth-form-fields";
import { useAuth } from "@/features/auth/auth-provider";
import { AuthSplitShell } from "@/features/auth/auth-split-shell";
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
    <AuthSplitShell
      mode="login"
      headingId="login-heading"
      title="Masuk ke Workspace SPCA"
      description="Kelola sesi pemotretan, tinjau deteksi ekspresi wajah, dan seleksi foto yang siap diekspor."
    >
      <form
        onSubmit={handleSubmit}
        method="POST"
        noValidate
        aria-labelledby="login-heading"
        className="flex flex-col gap-5"
      >
        <AuthErrorBanner message={errors.form} />

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-email">Email</Label>
          <AuthInputIconField
            icon={<EnvelopeSimple className="size-4" weight="regular" />}
          >
            <Input
              ref={emailRef}
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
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
                  setErrors((prev) => ({
                    ...prev,
                    email: undefined,
                    form: undefined,
                  }));
                }
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className="pl-10"
            />
          </AuthInputIconField>
          <AuthFieldError id="login-email-error" message={errors.email} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-password">Password</Label>
          <AuthInputIconField
            icon={<LockKey className="size-4" weight="regular" />}
            trailingAction={
              <AuthPasswordVisibilityToggle
                visible={showPassword}
                onToggle={() => setShowPassword((prev) => !prev)}
              />
            }
          >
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
              className="pr-12 pl-10"
            />
          </AuthInputIconField>
          <AuthFieldError id="login-password-error" message={errors.password} />
        </div>

        <Button
          type="submit"
          variant="highlight"
          shape="pill"
          size="lg"
          disabled={submitting}
          className="mt-1 w-full"
        >
          <SignIn
            className="transition-transform duration-200 group-hover/button:translate-x-0.5"
            weight="bold"
            aria-hidden="true"
          />
          <span>{submitting ? "Memeriksa sesi..." : "Masuk ke Workspace"}</span>
        </Button>

        {env.isDemoMode ? (
          <p className="rounded-lg border border-border bg-muted/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
            Mode simulasi lokal aktif: masukkan email dan password apa saja
            untuk menguji alur workspace tanpa backend.
          </p>
        ) : null}
      </form>

      <div className="flex items-center justify-between border-t border-border pt-4 text-sm text-muted-foreground">
        <span>Belum punya akun?</span>
        <Link
          href="/register"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Daftar akun baru
        </Link>
      </div>
    </AuthSplitShell>
  );
}
