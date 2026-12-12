import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Button from "../../components/ui/Button.jsx";
import Input from "../../components/ui/Input.jsx";
import { loginSchema } from "../../features/auth/auth.schemas.js";
import { useLoginMutation } from "../../features/auth/useAuthMutations.js";
import { getApiErrorMessage } from "../../lib/axios.js";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLoginMutation();

  const successBanner = location.state?.message ?? "";
  const prefilledEmail = location.state?.email ?? "";
  const fromPath = location.state?.from?.pathname;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: prefilledEmail,
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = async (values) => {
    try {
      const data = await loginMutation.mutateAsync({
        email: values.email,
        password: values.password,
      });

      const target =
        fromPath || (data?.user?.role === "ADMIN" ? "/admin" : "/events");
      navigate(target, { replace: true });
    } catch {
      // Handled via loginMutation.error alert below
    }
  };

  return (
    <AuthLayout
      badgeIcon={<BadgeCheck className="h-4 w-4" aria-hidden="true" />}
      badgeText="Instant E-Tickets"
      heroTitle="Front-row access to concerts, summits, and live culture."
      heroDescription="Reserve verified seats in seconds with transparent pricing and effortless booking management."
    >
      <div className="mb-5">
        <h1 className="text-headline-lg text-on-surface text-balance">
          Welcome back
        </h1>
        <p className="text-body-md text-on-surface-variant mt-1.5 text-pretty">
          Sign in to access your tickets, manage bookings, and discover upcoming
          live experiences.
        </p>
      </div>

      {successBanner && (
        <div
          role="status"
          className="mb-4 p-2.5 rounded-lg bg-success-container text-on-success-container text-body-sm font-medium"
        >
          {successBanner}
        </div>
      )}

      {loginMutation.isError && (
        <div
          role="alert"
          className="mb-4 p-2.5 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium"
        >
          {getApiErrorMessage(loginMutation.error, "Invalid email or password")}
        </div>
      )}

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <Input
          label="Email address"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail className="h-[18px] w-[18px]" aria-hidden="true" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Enter your password"
          leftIcon={<Lock className="h-[18px] w-[18px]" aria-hidden="true" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="p-1 rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-150"
            >
              {showPassword ? (
                <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          }
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded-sm border-outline-variant text-primary-container focus:ring-primary-container"
              {...register("rememberMe")}
            />
            <span className="text-body-md text-on-surface-variant">
              Remember me
            </span>
          </label>
          <span className="text-label-md text-on-surface-variant">
            JWT Bearer Session
          </span>
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={loginMutation.isPending}
          className="w-full mt-1"
        >
          Sign In
        </Button>
      </form>

      <p className="mt-5 text-center text-body-md text-on-surface-variant">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="text-label-lg text-primary-container hover:text-primary ml-1 transition-colors duration-150"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
