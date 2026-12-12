import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, LockKeyhole, Mail, User, Zap } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Button from "../../components/ui/Button.jsx";
import Input from "../../components/ui/Input.jsx";
import { registerSchema } from "../../features/auth/auth.schemas.js";
import { useRegisterMutation } from "../../features/auth/useAuthMutations.js";
import { getApiErrorMessage } from "../../lib/axios.js";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const onSubmit = async (values) => {
    try {
      await registerMutation.mutateAsync({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Account created! Sign in with your credentials.",
          email: values.email,
        },
      });
    } catch {
      // Handled via registerMutation.error alert below
    }
  };

  return (
    <AuthLayout
      badgeIcon={<Zap className="h-4 w-4" aria-hidden="true" />}
      badgeText="Zero Hidden Fees"
      heroTitle="One account for every live moment."
      heroDescription="Discover curated concerts, industry conferences, sports finals, and theatre productions with real-time seat availability."
    >
      <div className="mb-4">
        <h1 className="text-headline-lg text-on-surface text-balance">
          Create your account
        </h1>
        <p className="text-body-md text-on-surface-variant mt-1 text-pretty">
          Join Eventra to book tickets in seconds and keep all your passes in
          one place.
        </p>
      </div>

      {registerMutation.isError && (
        <div
          role="alert"
          className="mb-3 p-2.5 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium"
        >
          {getApiErrorMessage(registerMutation.error, "Registration failed")}
        </div>
      )}

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3"
      >
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Maya Lin"
          leftIcon={<User className="h-[18px] w-[18px]" aria-hidden="true" />}
          error={errors.name?.message}
          {...register("name")}
        />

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
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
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

        <Input
          label="Confirm password"
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          leftIcon={
            <LockKeyhole className="h-[18px] w-[18px]" aria-hidden="true" />
          }
          rightIcon={
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              className="p-1 rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-150"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          }
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="flex flex-col gap-1 mt-1">
          <label className="inline-flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 w-4 h-4 rounded-sm border-outline-variant text-primary-container focus:ring-primary-container"
              {...register("acceptTerms")}
            />
            <span className="text-body-sm text-on-surface-variant">
              I agree to the{" "}
              <a
                href="#terms"
                onClick={(e) => e.preventDefault()}
                className="text-primary-container underline"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="#privacy"
                onClick={(e) => e.preventDefault()}
                className="text-primary-container underline"
              >
                Privacy Policy
              </a>
              .
            </span>
          </label>
          {errors.acceptTerms?.message && (
            <p role="alert" className="text-body-sm text-error font-medium">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={registerMutation.isPending}
          className="w-full mt-1"
        >
          Create Account
        </Button>
      </form>

      <p className="mt-4 text-center text-body-md text-on-surface-variant">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-label-lg text-primary-container hover:text-primary ml-1 transition-colors duration-150"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
