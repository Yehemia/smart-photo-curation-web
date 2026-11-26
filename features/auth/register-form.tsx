"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EnvelopeSimple, LockKey, UserPlus } from "@phosphor-icons/react";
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
    <AuthSplitShell
      mode="register"
      headingId="register-heading"
      title="Buat Akun SPCA"
      description="Daftar untuk membuat project pemotretan, mengunggah batch foto, dan mengelola kurasi ekspresi wajah."
    >
      <form
        onSubmit={handleSubmit}
        method="POST"
        noValidate
        aria-labelledby="register-heading"
        className="flex flex-col gap-5"
      >
        <AuthErrorBanner message={errors.form} />

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-email">Email</Label>
          <AuthInputIconField
            icon={<EnvelopeSimple className="size-4" weight="regular" />}
          >
            <Input
              ref={emailRef}
              id="register-email"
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
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
              className="pl-10"
            />
          </AuthInputIconField>
          <AuthFieldError id="register-email-error" message={errors.email} />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <Label htmlFor="register-password">Password</Label>
            <span
              id="register-password-hint"
              className="text-xs text-muted-foreground"
            >
              Minimal 8 karakter
            </span>
          </div>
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
              className="pr-12 pl-10"
            />
          </AuthInputIconField>
          <AuthFieldError
            id="register-password-error"
            message={errors.password}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-confirm-password">
            Konfirmasi Password
          </Label>
          <AuthInputIconField
            icon={<LockKey className="size-4" weight="regular" />}
          >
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
              className="pl-10"
            />
          </AuthInputIconField>
          <AuthFieldError
            id="register-confirm-error"
            message={errors.confirmPassword}
          />
        </div>

        <Button
          type="submit"
          variant="highlight"
          shape="pill"
          size="lg"
          disabled={submitting}
          className="mt-1 w-full"
        >
          <UserPlus
            className="transition-transform duration-200 group-hover/button:translate-x-0.5"
            weight="bold"
            aria-hidden="true"
          />
          <span>{submitting ? "Mendaftarkan akun..." : "Buat Akun SPCA"}</span>
        </Button>
      </form>

      <div className="flex items-center justify-between border-t border-border pt-4 text-sm text-muted-foreground">
        <span>Sudah punya akun?</span>
        <Link
          href="/login"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Masuk di sini
        </Link>
      </div>
    </AuthSplitShell>
  );
}
