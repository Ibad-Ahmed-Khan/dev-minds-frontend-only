"use client";

import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import "./sign-up.css";

type FormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const SignUp = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormData>();

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const password = watch("password");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        name: data.name,
        email: data.email,
        password: data.password,
        role: "employee",
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        setSuccess("Registration successful!");

        setTimeout(() => {
          router.push("/dashboard");
        }, 1000);
      } else {
        setError(response.data.message || "Something went wrong");
      }
    } catch (error: any) {
      if (error.response) {
        setError(error.response.data?.message || "Registration failed");
      } else setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="signup-container">
      <div className="signup-wrapper">
        <div className="signup-header">
          <div className="signup-logo">
            <span className="logo-icon">PB</span>
          </div>
          {/* <h2 className="signup-title">Create Account</h2>
          <p className="signup-subtitle">Start using the billing system</p> */}
        </div>

        <div className="signup-card fade-in">
          {success && (
            <div className="signup-alert success">
              <p className="signup-alert-text">{success}</p>
            </div>
          )}
          {error && (
            <div className="signup-alert error">
              <p className="signup-alert-text">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="signup-form">
            <div className="signup-input-group">
              <label className="signup-label">Full Name</label>
              <input
                type="text"
                {...register("name", { required: "Name is required" })}
                placeholder="Enter your full name"
                className={`signup-input ${errors.name ? "error" : ""}`}
              />
              {errors.name && (
                <span className="signup-error">{errors.name.message}</span>
              )}
            </div>

            <div className="signup-input-group">
              <label className="signup-label">Email Address</label>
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
                className={`signup-input ${errors.email ? "error" : ""}`}
              />
              {errors.email && (
                <span className="signup-error">{errors.email.message}</span>
              )}
            </div>

            <div className="signup-input-group">
              <label className="signup-label">Password</label>
              <div className="signup-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                  placeholder="Create a password"
                  className={`signup-input ${errors.password ? "error" : ""}`}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="signup-password-toggle"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && (
                <span className="signup-error">{errors.password.message}</span>
              )}
              <span className="signup-hint">Must be at least 6 characters</span>
            </div>

            <div className="signup-input-group">
              <label className="signup-label">Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) =>
                    value === password || "Passwords do not match",
                })}
                placeholder="Confirm your password"
                className={`signup-input ${
                  errors.confirmPassword ? "error" : ""
                }`}
              />
              {errors.confirmPassword && (
                <span className="signup-error">
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>

            <button type="submit" disabled={loading} className="signup-button">
              {loading ? (
                <>
                  <span className="signup-spinner"></span>
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="signup-footer">
            <p className="signup-footer-text">
              Already have an account?{" "}
              <a href="/login" className="signup-footer-link">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
