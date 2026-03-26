"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/utils/auth";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = await getToken();
      if (!token) {
        // Capture current URL to redirect back after login
        const currentPath = window.location.pathname + window.location.search;
        const returnTo = encodeURIComponent(currentPath);
        
        // Redirect to login with returnTo parameter (matching extension)
        router.push(`/login?returnTo=${returnTo}`);
      } else {
        // Allow access
        setIsAuthorized(true);
      }
    };
    
    checkAuth();
  }, [router]);

  // Show a loading spinner while checking authentication
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
}
