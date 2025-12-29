"use client";
import { useState, useContext, useEffect } from "react";
import Head from "next/head";
import styles from "../css/Login.module.css"; // Assuming you create a CSS module
import AuthContext from "../context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
const LoginPage = () => {
  // 1. State for managing form input values
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginUser } = useContext(AuthContext);
  const [alert, setAlert] = useState({ type: "", message: "" });
  const router = useRouter();

  // 2. Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert({ type: "", message: "" });

    loginUser(email, password)
      .then(() => {
        setAlert({ type: "success", message: "تم تسجيل الدخول بنجاح ✅" });
        setTimeout(() => router.push("/"), 650);
      })
      .catch((err) => {
        setAlert({
          type: "error",
          message: err || "اسم المستخدم أو كلمة المرور غير صحيحة",
        });
        setError(err || "اسم المستخدم أو كلمة المرور غير صحيحة");
        console.log(err);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className={styles.container}>
      <Head>
        <title>Todo List Login</title>
        <meta
          name="description"
          content="Login to your Todo List application"
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <div className={styles.loginCard}>
          <h1>Todo List Login</h1>
          {/* 4. Display error message if present */}
          {error && <p className={styles.error}>{error}</p>}

          <form onSubmit={handleSubmit} className={styles.loginForm}>
            <div className={styles.inputGroup}>
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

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

            <button
              type="submit"
              disabled={loading}
              className={styles.loginButton}
            >
              {loading ? "Logging In..." : "Log In"}
            </button>
          </form>

          <p className={styles.signupText}>
            Don't have an account? <Link href="/signup">Sign Up</Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
