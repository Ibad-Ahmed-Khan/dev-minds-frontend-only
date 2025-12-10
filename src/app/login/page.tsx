"use client";

import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import "./login.css";

type FormData = {
  name?: string;
  email: string;
  password: string;
  confirmPassword?: string;
};

const LoginPage = () => {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const password = watch("password");

  // Handle form submission
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      let response;

      if (isLogin) {
        // Login request
        response = await axios.post(`${API_URL}/auth/login`, {
          email: data.email,
          password: data.password,
        });
      } else {
        // Register request
        response = await axios.post(`${API_URL}/auth/register`, {
          name: data.name,
          email: data.email,
          password: data.password,
          role: "employee",
        });
      }

      if (response.data.success) {
        // Store token in localStorage
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        setSuccess(isLogin ? "Login successful!" : "Registration successful!");

        // Redirect to dashboard after 1 second
        setTimeout(() => {
          router.push("/dashboard");
        }, 1000);
      } else {
        setError(response.data.message || "Something went wrong");
      }
    } catch (error: any) {
      console.error("Auth error:", error);

      if (error.response) {
        setError(error.response.data?.message || "Authentication failed");
      } else if (error.request) {
        setError("Network error. Please check your connection.");
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Reset form when switching between login/register
  const toggleMode = () => {
    setIsLogin(!isLogin);
    reset();
    setError("");
    setSuccess("");
  };

  // Demo credentials for testing
  const fillDemoCredentials = (type: "admin" | "employee") => {
    const credentials = {
      admin: { email: "admin@example.com", password: "password123" },
      employee: { email: "employee@example.com", password: "password123" },
    };

    reset({
      email: credentials[type].email,
      password: credentials[type].password,
      name: "",
      confirmPassword: "",
    });
  };

  return (
    <div className="login-container">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="logo">PB</div>
        </div>

        {/* Demo credentials buttons */}
        {isLogin && (
          <div className="demo-buttons grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => fillDemoCredentials("admin")}
              className="btn btn-primary"
            >
              <i className="fas fa-crown"></i>
              Admin Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials("employee")}
              className="btn btn-secondary"
            >
              <i className="fas fa-user"></i>
              Employee Demo
            </button>
          </div>
        )}

        {/* Card */}
        <div className="card fade-in">
          {/* Success Message */}
          {success && (
            <div className="alert alert-success">
              <i className="fas fa-check-circle"></i>
              <div>
                <p className="font-semibold">{success}</p>
                <p className="text-sm mt-1">Redirecting to dashboard...</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="alert alert-error">
              <i className="fas fa-exclamation-circle"></i>
              <div>
                <p className="font-semibold">{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name field (only for register) */}
            {!isLogin && (
              <div className="input-group">
                <label className="label">Full Name</label>
                <input
                  type="text"
                  {...register("name", {
                    required: !isLogin ? "Name is required" : false,
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters",
                    },
                  })}
                  placeholder="Enter your full name"
                  className={`input ${errors.name ? "input-error" : ""}`}
                />
                {errors.name && (
                  <span className="error-text">{errors.name.message}</span>
                )}
              </div>
            )}

            {/* Email field */}
            <div className="input-group">
              <label className="label">Email Address</label>
              <input
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address",
                  },
                })}
                placeholder="Enter your email"
                className={`input ${errors.email ? "input-error" : ""}`}
              />
              {errors.email && (
                <span className="error-text">{errors.email.message}</span>
              )}
            </div>

            {/* Password field */}
            <div className="input-group">
              <label className="label">Password</label>
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                  placeholder="Enter your password"
                  className={`input ${errors.password ? "input-error" : ""}`}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="password-toggle"
                >
                  <i
                    className={`fas ${
                      showPassword ? "fa-eye-slash" : "fa-eye"
                    }`}
                  ></i>
                </button>
              </div>
              {errors.password && (
                <span className="error-text">{errors.password.message}</span>
              )}
              {!isLogin && (
                <span className="helper-text">
                  Must be at least 6 characters
                </span>
              )}
            </div>

            {/* Confirm Password (only for register) */}
            {!isLogin && (
              <div className="input-group">
                <label className="label">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("confirmPassword", {
                    required: !isLogin ? "Please confirm your password" : false,
                    validate: (value) =>
                      value === password || "Passwords do not match",
                  })}
                  placeholder="Confirm your password"
                  className={`input ${
                    errors.confirmPassword ? "input-error" : ""
                  }`}
                />
                {errors.confirmPassword && (
                  <span className="error-text">
                    {errors.confirmPassword.message}
                  </span>
                )}
              </div>
            )}

            {/* Remember me & Forgot password */}
            {isLogin && (
              <div className="flex items-center justify-between">
                <label className="checkbox">
                  <input type="checkbox" />
                  <span className="text-sm">Remember me</span>
                </label>
                <a href="#" className="link text-sm">
                  Forgot password?
                </a>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-full"
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner spinner"></i>
                  {isLogin ? "Signing in..." : "Creating account..."}
                </>
              ) : isLogin ? (
                <>
                  <i className="fas fa-sign-in-alt"></i>
                  Sign In
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus"></i>
                  Create Account
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-8 pt-6 border-t border-color">
            {/* Mode toggle */}
            <div className="text-center mb-4" style={{ marginTop: "6px" }}>
              <p className="text-sm text-secondary">
                Don't have an account?
                <a href="/sign-up" className="link ml-1">
                  Sign up
                </a>
              </p>
            </div>

            {/* Social login */}
            <div className="mt-6">
              <div className="divider">
                <span>Or continue with</span>
              </div>
              <div className="social-buttons">
                <button type="button" className="social-btn">
                  <i className="fab fa-google text-red-500"></i>
                  Google
                </button>
                <button type="button" className="social-btn">
                  <i className="fab fa-github"></i>
                  GitHub
                </button>
              </div>
            </div>

            {/* Footer */}
            <div
              className="pt-4 border-t border-color"
              style={{ marginTop: "6px" }}
            >
              <p className="text-center text-xs text-light">
                By continuing, you agree to our{" "}
                <a href="#" className="link">
                  Terms
                </a>{" "}
                and{" "}
                <a href="#" className="link">
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Demo info */}
        {isLogin && (
          <div className="mt-6 text-center">
            <p className="text-sm text-light">
              Use demo buttons above for quick testing
            </p>
          </div>
        )}

        {/* Add inline styles for specific components */}
        <style jsx>{`
          .login-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1rem;
            background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
          }

          .logo {
            width: 4rem;
            height: 4rem;
            background: linear-gradient(135deg, #2563eb, #3b82f6);
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1.5rem;
            font-size: 1.5rem;
            box-shadow: var(--shadow-lg);
          }

          .title {
            font-size: 2rem;
            font-weight: 700;
            color: var(--text-primary);
            margin-bottom: 0.5rem;
          }

          .subtitle {
            color: var(--text-secondary);
            font-size: 0.875rem;
          }

          .border-color {
            border-color: var(--border-color);
          }

          .text-red-500 {
            color: #ef4444;
          }

          .text-secondary {
            color: var(--text-secondary);
          }

          .text-light {
            color: var(--text-light);
          }
        `}</style>
      </div>
    </div>
  );
};

export default LoginPage;
