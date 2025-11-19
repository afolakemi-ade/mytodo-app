"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import styles from "./register.module.css";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    terms: false,
  });

  useEffect(() => {
    const savedEmail = localStorage.getItem("email");
    const savedPassword = localStorage.getItem("password");
    setForm((prev) => ({
      ...prev,
      email: savedEmail || "",
      password: savedPassword || "",
    }));
  }, []);

  useEffect(() => {
    localStorage.setItem("email", form.email);
    localStorage.setItem("password", form.password);
  }, [form.email, form.password]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        email: form.email,
        password: form.password,
       
      };
       const response = await axios.post(
         "https://node-task-production.up.railway.app/api/auth/register/",
         data
       );

       console.log("Registration successful:", response.data);

       localStorage.setItem("userData", JSON.stringify(response.data));

      alert("Account created successfully!");
      setForm({
        email: "",
        password: "",
        terms: false,
      });
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Create Account</h1>
    

        <form className={styles.form} onSubmit={handleSubmit}>

          <label className={styles.header}>Email</label>
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="aramide@gmail.com"
            className={styles.input}
            required
          />

          <div className={styles.passwordField}>
            <label className={styles.header}>Create Password</label>
            <div className={styles.passwordWrapper}>
              <div className={styles.inputGroup}>
                <div className={styles.passwordContainer}>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter Password Here"
                    className={styles.passwordInput}
                    required
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.checkboxContainer}>
            <input
              type="checkbox"
              id="terms"
              name="terms"
              checked={form.terms}
              onChange={handleChange}
              required
            />
            <label className={styles.terms}>
              By clicking create account, you are agreeing to our{" "}
              <a href="/terms" className={styles.link}>
                Terms and Privacy Policy
              </a>
            </label>
          </div>

          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? "Creating Account ..." : "Create account"}
          </button>
        </form>

        <p className={styles.loginText}>
          Already have an account?{" "}
          <Link href="/login" className={styles.loginLink}>
            Sign In
          </Link>
        </p>
      </div>
      </div>

  );
}
