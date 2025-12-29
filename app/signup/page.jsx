"use client";

import React, { useState, useContext } from "react";
import styles from "../css/Login.module.css"; // Assuming you create a CSS module
import Head from "next/head";
import axios from "axios";
import { useRouter } from "next/navigation";
import AuthContext from "../context/AuthContext";
const SignupForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", message: "" });
  const router = useRouter();
  const { signupUser } = useContext(AuthContext);
  const [error, setError] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert({ type: "", message: "" });
    if (password !== confirmPassword) {
      setError("Password and Confirm Password do not match.");
      setLoading(false);
      return;
    }
    signupUser({
      name,
      email,
      password,
      phone,
      address,
      city,
    })
      .then(() => {
        setAlert({ type: "success", message: "تم تسجيل الدخول بنجاح ✅" });
        setTimeout(() => router.push("/login"), 650);
      })
      .catch((err) => {
        setAlert({
          type: "error",
          message: err || "اسم المستخدم أو كلمة المرور غير صحيحة",
        });
        setError(err);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className={styles.container}>
      <Head>
        <title>Todo List Sign Up</title>
        <meta
          name="description"
          content="Create a new account for your Todo List"
        />
      </Head>

      <main className={styles.main}>
        {/* نستخدم نفس فئة loginCard للحفاظ على شكل البطاقة */}
        <div className={styles.loginCard}>
          <h1>Create Your Todo Account</h1>

          {error && <p className={styles.error}>{error}</p>}

          <form onSubmit={handleSubmit} className={styles.loginForm}>
            {/* حقل الاسم الكامل */}
            <div className={styles.inputGroup}>
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {/* حقل البريد الإلكتروني */}
            <div className={styles.inputGroup}>
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {/* حقل كلمة المرور */}
            <div className={styles.inputGroup}>
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {/* حقل تأكيد كلمة المرور */}
            <div className={styles.inputGroup}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {/* زر التسجيل */}
            <button
              type="submit"
              disabled={loading}
              className={styles.loginButton}
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          {/* رابط العودة لتسجيل الدخول */}
          <p className={styles.signupText}>
            Already have an account? <a href="/login">Log In</a>
          </p>
        </div>
      </main>
    </div>
  );
};

export default SignupForm;
