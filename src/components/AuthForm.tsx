"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { setToken } from "@/utils/auth";
import { loginUser, registerUser } from "@/services/authService";
import { useFormik } from "formik";
import * as Yup from "yup";

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const isLogin = mode === "login";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Get the return URL from query params (for extension redirect)
  // Extension uses 'returnTo' parameter
  const returnUrl = searchParams.get('returnTo');

  // Validation Schema using Yup
  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Adresse email invalide")
      .required("L'email est requis"),
    password: Yup.string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .required("Le mot de passe est requis"),
    ...(isLogin
      ? {}
      : {
          confirmPassword: Yup.string()
            .oneOf([Yup.ref("password")], "Les mots de passe ne correspondent pas")
            .required("Veuillez confirmer votre mot de passe"),
        }),
  });

  // Formik Hook
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
      confirmPassword: "",
      remember: false,
    },
    validationSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      setAuthError(null);
      
      try {
        let result;
        if (isLogin) {
          // Real API Login
          result = await loginUser(values.email, values.password);
        } else {
          // Real API Register - use email as name
          const name = values.email.split('@')[0];
          result = await registerUser(values.email, name, values.password);
        }
        
        if (!result.success) {
          setAuthError(result.message || "Une erreur est survenue.");
          return;
        }
        
        // Save the token
        await setToken(result.token!, values.remember);
        
        // Redirect to returnUrl (if provided by extension) or dashboard
        if (returnUrl) {
          window.location.href = returnUrl;
        } else {
          router.push("/dashboard");
        }
      } catch (error) {
        console.error("Authentication failed:", error);
        setAuthError("Une erreur est survenue lors de l'authentification.");
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <>
      {/* Header with Avatar */}
      <header className="flex flex-col items-center mb-10">
        <div 
          className="w-16 h-16 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-800 border border-zinc-700 shadow-inner flex items-center justify-center mb-4"
          aria-hidden="true"
        >
          <svg className="w-8 h-8 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {isLogin ? "Me connecter" : "Créer mon compte"}
        </h1>
      </header>

      {/* Form */}
      <form onSubmit={formik.handleSubmit} className="flex flex-col gap-5" noValidate>
        
        {/* Global Error Message */}
        {authError && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm" role="alert">
            {authError}
          </div>
        )}

        {/* Email Field */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="email">
            Adresse email
          </label>
          <input 
            type="email" 
            id="email"
            name="email"
            autoComplete="email"
            placeholder="Saisissez votre adresse email"
            aria-required="true"
            aria-invalid={formik.touched.email && Boolean(formik.errors.email)}
            aria-describedby={formik.touched.email && formik.errors.email ? "email-error" : undefined}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.email}
            className={`w-full bg-zinc-950/50 border rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 transition-all sm:text-sm ${
              formik.touched.email && formik.errors.email 
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20" 
                : "border-zinc-700 focus:border-white focus:ring-white/20"
            }`}
          />
          {formik.touched.email && formik.errors.email && (
            <p id="email-error" className="mt-2 text-sm text-red-400">
              {formik.errors.email}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="password">
            Mot de passe
          </label>
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"} 
              id="password"
              name="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder="Saisissez votre mot de passe"
              aria-required="true"
              aria-invalid={formik.touched.password && Boolean(formik.errors.password)}
              aria-describedby={formik.touched.password && formik.errors.password ? "password-error" : undefined}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
              className={`w-full bg-zinc-950/50 border rounded-xl px-4 py-3 pr-12 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 transition-all sm:text-sm ${
                formik.touched.password && formik.errors.password 
                  ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20" 
                  : "border-zinc-700 focus:border-white focus:ring-white/20"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 focus:outline-none focus:text-white p-1 rounded-md transition-colors"
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
              )}
            </button>
          </div>
          {formik.touched.password && formik.errors.password && (
            <p id="password-error" className="mt-2 text-sm text-red-400">
              {formik.errors.password}
            </p>
          )}
        </div>

        {/* Confirm Password Field (Register Only) */}
        {!isLogin && (
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="confirmPassword">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Confirmez votre mot de passe"
                aria-required="true"
                aria-invalid={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
                aria-describedby={formik.touched.confirmPassword && formik.errors.confirmPassword ? "confirm-password-error" : undefined}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.confirmPassword}
                className={`w-full bg-zinc-950/50 border rounded-xl px-4 py-3 pr-12 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 transition-all sm:text-sm ${
                  formik.touched.confirmPassword && formik.errors.confirmPassword 
                    ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20" 
                    : "border-zinc-700 focus:border-white focus:ring-white/20"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 focus:outline-none focus:text-white p-1 rounded-md transition-colors"
                aria-label={showConfirmPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showConfirmPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                )}
              </button>
            </div>
            {formik.touched.confirmPassword && formik.errors.confirmPassword && (
              <p id="confirm-password-error" className="mt-2 text-sm text-red-400">
                {formik.errors.confirmPassword}
              </p>
            )}
          </div>
        )}

        {/* Remember Me Checkbox (Login Only) */}
        {isLogin && (
          <div className="flex items-center mt-1">
            <input 
              type="checkbox" 
              id="remember"
              name="remember"
              onChange={formik.handleChange}
              checked={formik.values.remember}
              className="w-5 h-5 rounded border-zinc-600 bg-zinc-950 text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-zinc-900 transition-colors cursor-pointer accent-white"
            />
            <label htmlFor="remember" className="ml-3 text-sm text-zinc-300 cursor-pointer select-none hover:text-white transition-colors">
              Rester connecté.e
            </label>
          </div>
        )}

        {/* Submit Button */}
        <button 
          type="submit"
          disabled={isLoading}
          className="w-full bg-white text-zinc-950 font-semibold rounded-xl py-3.5 mt-4 hover:bg-zinc-200 focus:outline-none focus:ring-4 focus:ring-zinc-500 focus:ring-offset-2 focus:ring-offset-zinc-950 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-white/5 disabled:opacity-70 disabled:cursor-not-allowed"
          aria-label={isLogin ? "Se connecter à votre compte" : "Valider la création de votre compte"}
        >
          {isLoading ? "Chargement..." : (isLogin ? "Se connecter" : "Valider")}
        </button>
      </form>

      {/* Toggle Login/Signup */}
      <div className="mt-8 text-center">
        <Link 
          href={isLogin 
            ? `/register${returnUrl ? `?returnTo=${encodeURIComponent(returnUrl)}` : ''}` 
            : `/login${returnUrl ? `?returnTo=${encodeURIComponent(returnUrl)}` : ''}`
          }
          className="text-sm text-zinc-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-4 focus:ring-offset-zinc-900 rounded-md px-2 py-1 transition-all inline-block"
          aria-label={isLogin ? "Aller au formulaire de création de compte" : "Aller au formulaire de connexion"}
        >
          {isLogin 
            ? "Pas encore de compte ? Créer un compte" 
            : "Déjà un compte ? Se connecter"}
        </Link>
      </div>
    </>
  );
}
