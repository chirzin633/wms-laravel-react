import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { getStoredUser, getToken, setAuth } from "../../../lib/storage";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginDefaultValues, loginSchema } from "../schemas";
import { useMutation } from "@tanstack/react-query";
import { loginApi } from "../api";
import { getErrorMessage } from "../../../lib/api";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Warehouse,
} from "lucide-react";

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  if (getToken() && getStoredUser()) {
    return <Navigate to="/dashboard" replace />;
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaultValues,
  });

  const loginMutation = useMutation({
    mutationFn: loginApi,
    onSuccess: (result) => {
      // save token, langsung ke dashboard
      setAuth(result.token, result.user);
      navigate("/dashboard", { replace: true });
    },
    onError: (error) => {
      setServerError(getErrorMessage(error));
    },
  });

  function onSubmit(values) {
    setServerError("");
    loginMutation.mutate(values);
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* panel kiri */}
      <section className="relative lg:w-[46%] xl:w-[45%] bg-brand text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden shrink-0 ">
        {/* aksen geometris */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full border border-white/6" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-accent/6" />
        <div className="pointer-events-none absolute top-1/2 right-8 w-32 h-32 rounded-3xl border border-accent/10 rotate-12" />

        {/* logo versi */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-3">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path
                d="M13 4C7.47715 4 3 8.47715 3 14V18C3 23.5228 7.47715 28 13 28V4Z"
                fill="#F3D059"
              />
              <rect
                x="16"
                y="4"
                width="12"
                height="24"
                rx="4"
                fill="#F3D059"
                fillOpacity="0.88"
              />
            </svg>
            <span className="text-[22px] font-bold tracking-tight">
              MyWarehouse
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11.5px] font-medium text-accent">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            WMS Portal
          </span>
        </div>

        {/* Hero */}
        <div className="relative z-10 my-10 lg:my-0 max-w-md mx-auto w-full">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/10 text-[12px] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              <span>99.9% Inventory Accuracy</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent text-brand text-[12px] font-semibold">
              <Warehouse className="w-3.5 h-3.5" />
              <span>Multi-Site Warehouse Control</span>
            </div>
          </div>

          <h2 className="text-[26px] sm:text-[30px] font-bold tracking-tight leading-tight">
            Precision warehouse operations,{" "}
            <span className="text-accent">in one place.</span>
          </h2>
          <p className="text-[13.5px] text-white/70 mt-3 leading-relaxed">
            Real-time shelf telemetry, stock routing, dan kontrol fulfillment
            multi-gudang semua dari satu dashboard.
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 border-t border-white/10 text-[12.5px] text-white/75">
          <p>MyWarehouse · Built for precision operations.</p>
          <span className="text-white/50 text-[11.5px] shrink-0">
            © 2026 Chirzin Attabiq.
          </span>
        </div>
      </section>

      {/* panel kanan */}
      <main className="flex flex-1 flex-col justify-center items-center px-4 sm:px-8 py-10 lg:py-12">
        <div className="w-full max-w-110">
          <div className="bg-surface rounded-3xl p-7 sm:p-9 border border-border-subtle">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-text-primary">
                Selamat datang kembali
              </h1>
              <p className="text-[13.5px] text-text-secondary mt-1.5 leading-relaxed">
                Masuk untuk mengelola gudang dan inventaris Anda.
              </p>
            </div>

            {/* Server error banner */}
            {serverError && (
              <div className="mb-4 px-4 py-3 rounded-2xl bg-negative/10 border border-negative/30 text-[12.5px] font-medium text-negative">
                {serverError}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-[12.5px] font-semibold text-text-primary mb-1.5"
                >
                  Email
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                    <Mail className="w-4.25 h-4.25" />
                  </span>

                  <input
                    type="email"
                    id="email"
                    autoComplete="email"
                    placeholder="Your email..."
                    className={`w-full h-11.5 pl-11 pr-4 rounded-2xl bg-surface-subtle border text-[13.5px] text-text-primary placeholder-text-muted focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand/10 transition-all ${
                      errors.email
                        ? "border-negative focus:border-negative"
                        : "border-border-subtle focus:border-brand"
                    }`}
                    {...register("email")}
                  />
                </div>

                <div>
                  {errors.email && (
                    <p className="text-[11.5px] text-negative mt-1 font-medium">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-[12.5px] font-semibold text-text-primary mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                    <Lock className="w-4.25 h-4.25" />
                  </span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Your password..."
                    className={`w-full h-11.5 pl-11 pr-11 rounded-2xl bg-surface-subtle border text-[13.5px] text-text-primary placeholder-text-muted focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand/10 transition-all ${
                      errors.password
                        ? "border-negative focus:border-negative"
                        : "border-border-subtle focus:border-brand"
                    }`}
                    {...register("password")}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-text-primary transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4.25 h-4.25" />
                    ) : (
                      <Eye className="w-4.25 h-4.25" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[11.5px] text-negative mt-1 font-medium">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || loginMutation.isPending}
                  className="w-full h-12 px-6 rounded-full bg-brand hover:bg-brand/90 text-white text-[14px] font-semibold flex items-center justify-center gap-2.5 shadow-[0_6px_18px_rgba(22,62,77,0.18)] transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>
                    {isSubmitting || loginMutation.isPending
                      ? "Loading..."
                      : "Masuk ke Dashboard"}
                  </span>

                  {!(isSubmitting || loginMutation.isPending) && (
                    <span className="w-6 h-6 rounded-full bg-accent text-brand flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              </div>
            </form>

            {/* Footer note */}
            <div className="mt-7 pt-5 border-t border-border-subtle text-center">
              <p className="text-[12.5px] text-text-secondary">
                Butuh akses gudang? Hubungi Operations Admin.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
