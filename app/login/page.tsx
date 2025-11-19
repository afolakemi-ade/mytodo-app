"use client";

import { useState, useEffect } from "react";
import styles from "./login.module.css";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const savedEmail = localStorage.getItem("email");
    if (savedEmail) setEmail(savedEmail);
  }, []);

  useEffect(() => {
    localStorage.setItem("email", email);
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "https://node-task-production.up.railway.app/api/auth/login",
        { email, password }
      );

      
      const { token } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("userData", JSON.stringify (response.data));
      localStorage.setItem("userData1", response.data);


      router.push("/todo");
      console.log('response',response.data )
    } catch (err: any) {
      if (err.response) {
        setError(
          err.response.data.message || "Login failed. Check credentials."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Welcome back</h1>
      <p className={styles.subtitle}>Sign in to your account</p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label}>Email</label>
        <input
          className={styles.input}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="aramide@gmail.com"
        />

        <label className={styles.label}>Password</label>
        <div className={styles.passwordWrapper}>
          <input
            className={`${styles.input} ${error ? styles.inputError : ""}`}
            type={showPwd ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Password Here"
          />
          <button
            type="button"
            disabled={loading}
            className={styles.eyeBtn}
            onClick={() => setShowPwd(!showPwd)}
          >
            {showPwd ? (
              <EyeOff size={18} color="#8E98A8" />
            ) : (
              <Eye size={18} color="#8E98A8" />
            )}
          </button>
        </div>

        {error && <div className={styles.errorText}>{error}</div>}

        <button className={styles.primaryBtn} type="submit" disabled={loading}>
          {loading ? (
            <div className={styles.loader}>Signing In ...</div>
          ) : (
            "Sign in"
          )}
        </button>

        <p className={styles.signupText}>
          Don't have an account?{" "}
          <Link href="/register" className={styles.create}>
            Create new account
          </Link>
        </p>
      </form>
    </div>
  );
}
