"use client";

import { createContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";

const AuthContext = createContext();
export default AuthContext;

export const AuthProvider = ({ children }) => {
  const router = useRouter();

  // ✅ تحميل التوكن من الكوكيز بأمان
  const getStoredTokens = () => {
    try {
      const cookieValue = Cookies.get("authTokens");
      if (!cookieValue) return null;
      const parsed = JSON.parse(cookieValue);
      if (parsed && typeof parsed.access === "string") return parsed;
      return null;
    } catch {
      return null;
    }
  };

  const [authTokens, setAuthTokens] = useState(getStoredTokens);
  const [user, setUser] = useState(() => {
    const tokens = getStoredTokens();
    if (tokens?.access) {
      try {
        return jwtDecode(tokens.access);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [loading, setLoading] = useState(true);

  // ✅ تسجيل الدخول
  const loginUser = async (email, password) => {
    try {
      const res = await axios.post("http://192.168.1.127:8000/api/login", {
        email,
        password,
      });

      if (res.status === 200) {
        const data = {
          access: res.data.access_token,
          refresh: res.data.refresh_token,
        };

        if (typeof data.access === "string") {
          setAuthTokens(data);
          setUser(jwtDecode(data.access));
          Cookies.set("authTokens", JSON.stringify(data), { expires: 7 });
          router.push("/");
          return Promise.resolve(data);
        } else {
          throw new Error("Invalid access token format");
        }
      } else {
        return Promise.reject("بيانات غير صحيحة");
      }
    } catch (err) {
      console.error("Login error:", err);
      return Promise.reject(
        err.response?.data?.error || "حدث خطأ أثناء تسجيل الدخول"
      );
    }
  };

  // ✅ إنشاء حساب ثم تسجيل الدخول مباشرة
  const signupUser = async (userData) => {
    try {
      const res = await axios.post(
        "http://192.168.1.127:8000/api/register",
        userData
      );

      if (res.status === 201) {
        router.push("/login");
      } else {
        throw new Error("حدث خطأ أثناء إنشاء الحساب");
      }
    } catch (err) {
      console.error("Signup error:", err);
      return Promise.reject(
        err.response?.data?.error || "حدث خطأ أثناء إنشاء الحساب"
      );
    }
  };

  // ✅ تسجيل الخروج
  const logoutUser = () => {
    setAuthTokens(null);
    setUser(null);
    Cookies.remove("authTokens");
    router.push("/login");
  };

  // ✅ تحديث التوكن
  const updateToken = async () => {
    const cookieToken = getStoredTokens();
    if (!cookieToken?.refresh) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "http://192.168.1.127:8000/api/refresh/",
        {
          refresh_token: cookieToken.refresh,
        }
      );

      if (response.status === 200 && typeof response.data.access === "string") {
        const data = response.data;
        Cookies.set("authTokens", JSON.stringify(data), { expires: 7 });
        setAuthTokens(data);
        setUser(jwtDecode(data.access));
      } else {
        logoutUser();
      }
    } catch (error) {
      console.error("Error during token refresh:", error);
      logoutUser();
    }

    if (loading) setLoading(false);
  };

  useEffect(() => {
    if (loading) updateToken();

    const interval = setInterval(() => {
      if (authTokens) updateToken();
    }, 1000 * 60 * 10); // كل 10 دقائق

    return () => clearInterval(interval);
  }, [authTokens, loading]);

  const contextData = {
    user,
    authTokens,
    loginUser,
    logoutUser,
    signupUser,
  };

  return (
    <AuthContext.Provider value={contextData}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
