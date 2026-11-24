"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeSlash, UserPlus, WarningCircle } from "@phosphor-icons/react";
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const nextErrors: RegisterErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = "Masukkan alamat email untuk pendaftaran.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Format email belum valid (contoh: nama@studio.com).";
    }

    if (password.length < 8) {
      nextErrors.password = "Password harus terdiri dari minimal 8 karakter.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Ulangi password untuk konfirmasi.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Konfirmasi password tidak cocok.";
    }

    if (
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.confirmPassword
    ) {
      setErrors(nextErrors);
      if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      } else if (nextErrors.confirmPassword) {
        confirmRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await register({ email: trimmedEmail, password });
      router.replace("/dashboard");
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Gagal mendaftarkan akun. Coba lagi beberapa saat.";
      setErrors({ form: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="gap-1.5">
        <CardTitle className="font-display text-xl font-semibold">
          <h1>Buat Akun SPCA</h1>
        </CardTitle>
        <CardDescription>
          Daftar untuk membuat project pemotretan, mengunggah batch foto, dan
          mengelola kurasi ekspresi wajah.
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
            <Label htmlFor="register-email">Email</Label>
            <Input
              ref={emailRef}
              id="register-email"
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
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
            />
            {errors.email ? (
              <p
                id="register-email-error"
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
            <Label htmlFor="register-password">Password</Label>
            <p
              id="register-password-hint"
              className="text-xs text-muted-foreground"
            >
              Minimal 8 karakter.
            </p>
            <div className="relative flex items-center">
              <Input
                ref={passwordRef}
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                enterKeyHint="next"
                required
                placeholder="Minimal 8 karakter"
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
                  errors.password
                    ? "register-password-hint register-password-error"
                    : "register-password-hint"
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
                id="register-password-error"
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

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="register-confirm-password">
              Konfirmasi Password
            </Label>
            <Input
              ref={confirmRef}
              id="register-confirm-password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              enterKeyHint="done"
              required
              placeholder="Ulangi password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                if (errors.confirmPassword || errors.form) {
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                    form: undefined,
                  }));
                }
              }}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword ? "register-confirm-error" : undefined
              }
            />
            {errors.confirmPassword ? (
              <p
                id="register-confirm-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-status-reject"
              >
                <WarningCircle
                  className="size-3.5 shrink-0"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>{errors.confirmPassword}</span>
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="highlight"
            disabled={submitting}
            className="w-full"
          >
            <UserPlus weight="bold" aria-hidden="true" />
            <span>{submitting ? "Mendaftarkan akun..." : "Buat Akun"}</span>
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-between text-sm text-muted-foreground">
        <span>Sudah punya akun?</span>
        <Link
          href="/login"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Masuk di sini
        </Link>
      </CardFooter>
    </Card>
  );
}
