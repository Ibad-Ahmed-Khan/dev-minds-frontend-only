"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import BaseLayout from "@/components/base_layout/BaseLayout";
import "./globals.css";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Paths that should not show navbar/footer
  const authPaths = [
    "/login",
    "/sign-up",
    "/forgot-password",
    "/reset-password",
  ];
  const isAuthPage = authPaths.includes(pathname);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    } else if (!isAuthPage) {
      // Redirect to login if not authenticated and not on auth page
      router.push("/login");
    }

    setIsLoading(false);
  }, [pathname, router, isAuthPage]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  };

  if (isLoading) {
    return (
      <html lang="en">
        <body>
          <div className="loading-screen">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body>
        {isAuthPage ? (
          // Auth pages without navbar/footer
          <div className="auth-container">{children}</div>
        ) : (
          // Protected pages with navbar/footer
          <BaseLayout
            user={user}
            onLogout={handleLogout}
            showNavbar={!isAuthPage}
            showFooter={!isAuthPage}
          >
            {children}
          </BaseLayout>
        )}
      </body>
    </html>
  );
}
