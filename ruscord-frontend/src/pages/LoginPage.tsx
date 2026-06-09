import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { authAPI } from "../services/api";
import styles from "./Auth.module.css";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    setUser,
    setAccessToken,
    setIsAuthenticated,
    setIsLoading,
    setError,
  } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setLocalLoading] = useState(false);
  const [error, setLocalError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalLoading(true);
    setLocalError("");

    try {
      const response = await authAPI.login(email, password);
      const { accessToken, user } = response.data;

      setUser(user);
      setAccessToken(accessToken);
      setIsAuthenticated(true);

      navigate("/");
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || "Ошибка при входе";
      setLocalError(errorMessage);
      setError(errorMessage);
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>Добро пожаловать в Ruscord</h1>
        <p className={styles.subtitle}>Введите учетные данные для входа</p>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={styles.submitBtn}
          >
            {isLoading ? "Вход..." : "Войти"}
          </button>
        </form>

        <div className={styles.footer}>
          <p>
            Нет аккаунта?{" "}
            <Link to="/signup" className={styles.link}>
              Зарегистрируйтесь
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
