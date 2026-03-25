"use client";

import { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Navbar from "./Navbar";
import { useRouter } from "next/navigation";
import { removeToken, getToken } from "@/utils/auth";
import { mockUpdateEmail, mockUpdatePassword } from "@/utils/mockAuth";

export default function Settings() {
  const router = useRouter();
  
  // States for UI toggles
  const [activeTab, setActiveTab] = useState<"email" | "password">("email");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // State for the Delete Account Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // State for success messages
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Store current user's email (extracted from token for mock purposes)
  const [currentUserEmail, setCurrentUserEmail] = useState<string>("");

  // Load current user email from token
  useEffect(() => {
    const loadUserEmail = async () => {
      const token = await getToken();
      if (token) {
        // Extract email from mock token format: "mock.jwt.[base64email].[timestamp]"
        try {
          const parts = token.split(".");
          if (parts.length >= 3 && parts[0] === "mock" && parts[1] === "jwt") {
            const email = atob(parts[2]);
            setCurrentUserEmail(email);
          }
        } catch (e) {
          console.error("Failed to parse token:", e);
        }
      }
    };
    loadUserEmail();
  }, []);

  // --- EMAIL FORM ---
  const emailFormik = useFormik({
    initialValues: {
      newEmail: "",
      currentPassword: "", // Required for security when changing email
    },
    validationSchema: Yup.object({
      newEmail: Yup.string().email("Adresse email invalide").required("L'email est requis"),
      currentPassword: Yup.string().required("Votre mot de passe actuel est requis pour confirmer"),
    }),
    onSubmit: async (values, { resetForm, setFieldError }) => {
      try {
        const result = await mockUpdateEmail(currentUserEmail, values.newEmail, values.currentPassword);
        
        if (!result.success) {
          setFieldError("currentPassword", result.message || "Erreur lors de la mise à jour.");
          return;
        }
        
        // Update the current email in state
        setCurrentUserEmail(values.newEmail);
        setSuccessMessage("Votre adresse email a été mise à jour avec succès.");
        resetForm();
        setTimeout(() => setSuccessMessage(null), 5000);
      } catch (error) {
        console.error("Email update failed:", error);
        setFieldError("currentPassword", "Une erreur est survenue.");
      }
    },
  });

  // --- PASSWORD FORM ---
  const passwordFormik = useFormik({
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    validationSchema: Yup.object({
      currentPassword: Yup.string().required("Votre mot de passe actuel est requis"),
      newPassword: Yup.string()
        .min(8, "Le mot de passe doit contenir au moins 8 caractères")
        .required("Le nouveau mot de passe est requis"),
      confirmNewPassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], "Les mots de passe ne correspondent pas")
        .required("Veuillez confirmer votre nouveau mot de passe"),
    }),
    onSubmit: async (values, { resetForm, setFieldError }) => {
      try {
        const result = await mockUpdatePassword(currentUserEmail, values.currentPassword, values.newPassword);
        
        if (!result.success) {
          setFieldError("currentPassword", result.message || "Erreur lors de la mise à jour.");
          return;
        }
        
        setSuccessMessage("Votre mot de passe a été mis à jour avec succès.");
        resetForm();
        setTimeout(() => setSuccessMessage(null), 5000);
      } catch (error) {
        console.error("Password update failed:", error);
        setFieldError("currentPassword", "Une erreur est survenue.");
      }
    },
  });

  // --- DELETE ACCOUNT ---
  const handleDeleteAccount = async () => {
    // Simulate API call to delete account
    await new Promise(resolve => setTimeout(resolve, 1000));
    await removeToken();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
          
          <h1 className="text-2xl sm:text-3xl font-semibold text-center mb-10 text-white tracking-tight">
            Modifier mes données
          </h1>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-8 bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-xl text-sm text-center" role="alert">
              {successMessage}
            </div>
          )}

          {/* Tabs */}
          <div className="flex p-1 bg-zinc-950/50 rounded-xl mb-8 border border-zinc-800/50">
            <button
              onClick={() => { setActiveTab("email"); setSuccessMessage(null); }}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                activeTab === "email" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Adresse Email
            </button>
            <button
              onClick={() => { setActiveTab("password"); setSuccessMessage(null); }}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                activeTab === "password" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Mot de passe
            </button>
          </div>

          {/* --- EMAIL TAB CONTENT --- */}
          {activeTab === "email" && (
            <form onSubmit={emailFormik.handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="newEmail">
                  Nouvelle adresse email
                </label>
                <input 
                  type="email" 
                  id="newEmail"
                  {...emailFormik.getFieldProps("newEmail")}
                  className="w-full bg-zinc-950/50 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-white focus:ring-2 focus:ring-white/20 transition-all sm:text-sm"
                />
                {emailFormik.touched.newEmail && emailFormik.errors.newEmail && (
                  <p className="mt-2 text-sm text-red-400">{emailFormik.errors.newEmail}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="currentPasswordEmail">
                  Mot de passe actuel
                </label>
                <input 
                  type="password" 
                  id="currentPasswordEmail"
                  {...emailFormik.getFieldProps("currentPassword")}
                  className="w-full bg-zinc-950/50 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-white focus:ring-2 focus:ring-white/20 transition-all sm:text-sm"
                />
                {emailFormik.touched.currentPassword && emailFormik.errors.currentPassword && (
                  <p className="mt-2 text-sm text-red-400">{emailFormik.errors.currentPassword}</p>
                )}
              </div>

              <button 
                type="submit"
                disabled={emailFormik.isSubmitting}
                className="w-full bg-white text-zinc-950 font-semibold rounded-xl py-3.5 mt-4 hover:bg-zinc-200 focus:outline-none focus:ring-4 focus:ring-zinc-500 focus:ring-offset-2 focus:ring-offset-zinc-950 transition-all disabled:opacity-70"
              >
                {emailFormik.isSubmitting ? "Mise à jour..." : "Mettre à jour l'email"}
              </button>
            </form>
          )}

          {/* --- PASSWORD TAB CONTENT --- */}
          {activeTab === "password" && (
            <form onSubmit={passwordFormik.handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="currentPassword">
                  Mot de passe actuel
                </label>
                <div className="relative">
                  <input 
                    type={showCurrentPassword ? "text" : "password"} 
                    id="currentPassword"
                    {...passwordFormik.getFieldProps("currentPassword")}
                    className="w-full bg-zinc-950/50 border border-zinc-700 rounded-xl px-4 py-3 pr-12 text-zinc-100 focus:outline-none focus:border-white focus:ring-2 focus:ring-white/20 transition-all sm:text-sm"
                  />
                  <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={showCurrentPassword ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z"}></path>{!showCurrentPassword && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>}</svg>
                  </button>
                </div>
                {passwordFormik.touched.currentPassword && passwordFormik.errors.currentPassword && (
                  <p className="mt-2 text-sm text-red-400">{passwordFormik.errors.currentPassword}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="newPassword">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <input 
                    type={showNewPassword ? "text" : "password"} 
                    id="newPassword"
                    {...passwordFormik.getFieldProps("newPassword")}
                    className="w-full bg-zinc-950/50 border border-zinc-700 rounded-xl px-4 py-3 pr-12 text-zinc-100 focus:outline-none focus:border-white focus:ring-2 focus:ring-white/20 transition-all sm:text-sm"
                  />
                  <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={showNewPassword ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z"}></path>{!showNewPassword && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>}</svg>
                  </button>
                </div>
                {passwordFormik.touched.newPassword && passwordFormik.errors.newPassword && (
                  <p className="mt-2 text-sm text-red-400">{passwordFormik.errors.newPassword}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2" htmlFor="confirmNewPassword">
                  Confirmer le nouveau mot de passe
                </label>
                <div className="relative">
                  <input 
                    type={showConfirmPassword ? "text" : "password"} 
                    id="confirmNewPassword"
                    {...passwordFormik.getFieldProps("confirmNewPassword")}
                    className="w-full bg-zinc-950/50 border border-zinc-700 rounded-xl px-4 py-3 pr-12 text-zinc-100 focus:outline-none focus:border-white focus:ring-2 focus:ring-white/20 transition-all sm:text-sm"
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={showConfirmPassword ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z"}></path>{!showConfirmPassword && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>}</svg>
                  </button>
                </div>
                {passwordFormik.touched.confirmNewPassword && passwordFormik.errors.confirmNewPassword && (
                  <p className="mt-2 text-sm text-red-400">{passwordFormik.errors.confirmNewPassword}</p>
                )}
              </div>

              <button 
                type="submit"
                disabled={passwordFormik.isSubmitting}
                className="w-full bg-white text-zinc-950 font-semibold rounded-xl py-3.5 mt-4 hover:bg-zinc-200 focus:outline-none focus:ring-4 focus:ring-zinc-500 focus:ring-offset-2 focus:ring-offset-zinc-950 transition-all disabled:opacity-70"
              >
                {passwordFormik.isSubmitting ? "Mise à jour..." : "Mettre à jour le mot de passe"}
              </button>
            </form>
          )}

        </div>
      </main>

      {/* --- DELETE ACCOUNT MODAL --- */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-6 mx-auto">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>

            <h2 className="text-xl font-bold text-center text-white mb-4">
              Supprimer mon compte ?
            </h2>
            
            <p className="text-zinc-400 text-center mb-8 text-sm leading-relaxed">
              Cette action est <strong className="text-zinc-200">définitive et irréversible</strong>. Toutes vos données, vos préférences et votre historique d'analyse seront supprimés de nos serveurs.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 px-4 py-3 bg-zinc-800 text-white font-medium rounded-xl hover:bg-zinc-700 transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-3 bg-red-500 text-white font-medium rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
              >
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
