import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGuilds } from "../hooks/useGuilds";
import { useAuthStore } from "../stores/authStore";
import styles from "./GuildInviteAccept.module.css";

const GuildInviteAccept: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { acceptInvitation } = useGuilds();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const handleAccept = async () => {
      if (!code) {
        setError("Invalid invite code");
        setLoading(false);
        return;
      }

      if (!user) {
        navigate("/login");
        return;
      }

      try {
        await acceptInvitation(code);
        setSuccess(true);
        setTimeout(() => {
          navigate("/");
        }, 2000);
      } catch (err: any) {
        const message =
          err.response?.data?.message || "Failed to accept invitation";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    handleAccept();
  }, [code, user, acceptInvitation, navigate]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {loading && (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Обработка приглашения...</p>
          </div>
        )}

        {success && !loading && (
          <div className={styles.successContainer}>
            <div className={styles.successIcon}>✓</div>
            <h2>Добро пожаловать!</h2>
            <p>Вы успешно присоединились к гильдии!</p>
            <p className={styles.redirectText}>
              Перенаправление на главную страницу...
            </p>
          </div>
        )}

        {error && !loading && (
          <div className={styles.errorContainer}>
            <div className={styles.errorIcon}>✕</div>
            <h2>Ошибка</h2>
            <p>{error}</p>
            <button className={styles.backButton} onClick={() => navigate("/")}>
              Вернуться на главную
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GuildInviteAccept;
