"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import "./Navbar.css";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
}

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/projects", label: "Projects", icon: "📁" },
  ];

  const adminLinks = [
    { href: "/users", label: "Users", icon: "👥" },
    { href: "/time-logs", label: "Time Logs", icon: "📈" },
    { href: "/settings", label: "Settings", icon: "⚙️" },
  ];

  const employeeLinks = [
    { href: "/time-logs", label: "My Time Logs", icon: "⏱️" },
    { href: "/profile", label: "Profile", icon: "👤" },
  ];

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user) return "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const handleLogout = () => {
    onLogout();
    router.push("/login");
  };

  const handleLogoClick = () => {
    router.push("/dashboard");
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const handleLinkClick = () => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen || isUserMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen, isUserMenuOpen]);

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          {/* Logo */}
          <div className="navbar-logo" onClick={handleLogoClick}>
            <div className="signup-logo">
              <span className="logo-icon">PB</span>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            className="mobile-menu-button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            <div className="hamburger-icon">
              <span
                className={`hamburger-line ${isMobileMenuOpen ? "line-1" : ""}`}
              ></span>
              <span
                className={`hamburger-line ${isMobileMenuOpen ? "line-2" : ""}`}
              ></span>
              <span
                className={`hamburger-line ${isMobileMenuOpen ? "line-3" : ""}`}
              ></span>
            </div>
          </button>

          {/* Navigation Links */}
          <div
            className={`nav-links ${isMobileMenuOpen ? "mobile-open" : ""}`}
            role="navigation"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${pathname === link.href ? "active" : ""}`}
                onClick={handleLinkClick}
                aria-current={pathname === link.href ? "page" : undefined}
              >
                <span className="nav-icon" aria-hidden="true">
                  {link.icon}
                </span>
                <span className="nav-label">{link.label}</span>
                {pathname === link.href && (
                  <span className="active-indicator" aria-hidden="true"></span>
                )}
              </Link>
            ))}

            {/* Admin Only Links */}
            {user?.role === "admin" &&
              adminLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${
                    pathname === link.href ? "active" : ""
                  }`}
                  onClick={handleLinkClick}
                  aria-current={pathname === link.href ? "page" : undefined}
                >
                  <span className="nav-icon" aria-hidden="true">
                    {link.icon}
                  </span>
                  <span className="nav-label">{link.label}</span>
                  {pathname === link.href && (
                    <span
                      className="active-indicator"
                      aria-hidden="true"
                    ></span>
                  )}
                </Link>
              ))}

            {/* Employee Only Links */}
            {user?.role === "employee" &&
              employeeLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${
                    pathname === link.href ? "active" : ""
                  }`}
                  onClick={handleLinkClick}
                  aria-current={pathname === link.href ? "page" : undefined}
                >
                  <span className="nav-icon" aria-hidden="true">
                    {link.icon}
                  </span>
                  <span className="nav-label">{link.label}</span>
                  {pathname === link.href && (
                    <span
                      className="active-indicator"
                      aria-hidden="true"
                    ></span>
                  )}
                </Link>
              ))}
          </div>

          {/* User Menu */}
          <div className="user-menu-container">
            <div
              className="user-profile"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              role="button"
              tabIndex={0}
              aria-label="User menu"
              aria-expanded={isUserMenuOpen}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsUserMenuOpen(!isUserMenuOpen);
                }
              }}
            >
              <div className="user-avatar" aria-hidden="true">
                {getUserInitials()}
              </div>
              <div className="user-info">
                <span className="user-name">{user?.name}</span>
                <span className={`user-role ${user?.role}`}>
                  <span className="role-dot"></span>
                  {user?.role}
                </span>
              </div>
              <div
                className={`dropdown-arrow ${isUserMenuOpen ? "open" : ""}`}
                aria-hidden="true"
              >
                ▼
              </div>
            </div>

            {/* User Dropdown Menu */}
            <div
              className={`user-dropdown ${isUserMenuOpen ? "open" : ""}`}
              role="menu"
              aria-label="User menu"
            >
              <div className="dropdown-header">
                <div className="dropdown-avatar" aria-hidden="true">
                  {getUserInitials()}
                </div>
                <div className="dropdown-user-info">
                  <div className="dropdown-name">{user?.name}</div>
                  <div className="dropdown-email">{user?.email}</div>
                  <div className={`dropdown-role ${user?.role}`}>
                    {user?.role === "admin" ? "Administrator" : "Employee"}
                  </div>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <Link
                href="/profile"
                className="dropdown-item"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                role="menuitem"
              >
                <span className="dropdown-icon" aria-hidden="true">
                  👤
                </span>
                <span>My Profile</span>
              </Link>

              <Link
                href="/settings"
                className="dropdown-item"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                role="menuitem"
              >
                <span className="dropdown-icon" aria-hidden="true">
                  ⚙️
                </span>
                <span>Settings</span>
              </Link>

              <div className="dropdown-divider"></div>

              <button
                className="dropdown-item logout"
                onClick={handleLogout}
                role="menuitem"
              >
                <span className="dropdown-icon" aria-hidden="true">
                  🚪
                </span>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        ></div>
      )}

      {/* User Menu Overlay */}
      {isUserMenuOpen && (
        <div
          className="dropdown-overlay"
          onClick={() => setIsUserMenuOpen(false)}
          aria-hidden="true"
        ></div>
      )}
    </>
  );
};

export default Navbar;
