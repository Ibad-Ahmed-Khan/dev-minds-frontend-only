"use client";

import React from "react";
import Navbar from "../Navbar/Navbar";
import Footer from "../footer/Footer";
import "./BaseLayout.css";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
}

interface BaseLayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  showNavbar?: boolean;
  showFooter?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const BaseLayout: React.FC<BaseLayoutProps> = ({
  children,
  user,
  onLogout,
  showNavbar = true,
  showFooter = true,
  fullWidth = false,
  className = "",
}) => {
  return (
    <div className="app-container">
      {showNavbar && <Navbar user={user} onLogout={onLogout} />}

      <main
        className={`main-content ${fullWidth ? "full-width" : ""} ${className}`}
      >
        {children}
      </main>

      {showFooter && <Footer />}
    </div>
  );
};

export default BaseLayout;
