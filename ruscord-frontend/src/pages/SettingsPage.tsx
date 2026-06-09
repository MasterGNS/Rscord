import React, { useState } from "react";
import { useProfile } from "../hooks/useProfile";
import styles from "./SettingsPage.module.css";

type TabType = "profile" | "password" | "username";

const SettingsPage: React.FC = () => {
  const {
    user,
    updateProfile,
    changePassword,
    changeUsername,
    deleteAccount,
    error,
    loading,
  } = useProfile();

  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [profileForm, setProfileForm] = useState({
    email: user?.email || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [usernameForm, setUsernameForm] = useState({
    newUsername: user?.username || "",
  });

  const [successMessage, setSuccessMessage] = useState("");
  const [localError, setLocalError] = useState("");

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    setSuccessMessage("");
    try {
      await updateProfile(profileForm);
      setSuccessMessage("Профиль успешно обновлен");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setLocalError(error || "Ошибка при обновлении профиля");
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    setSuccessMessage("");

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setLocalError("Пароли не совпадают");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setLocalError("Новый пароль должен содержать минимум 8 символов");
      return;
    }

    try {
      await changePassword(
        passwordForm.oldPassword,
        passwordForm.newPassword,
        passwordForm.confirmPassword,
      );
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccessMessage("Пароль успешно изменен");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setLocalError(
        error || "Ошибка при изменении пароля. Проверьте текущий пароль.",
      );
    }
  };

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    setSuccessMessage("");

    if (usernameForm.newUsername.length < 3) {
      setLocalError("Никнейм должен содержать минимум 3 символа");
      return;
    }

    if (usernameForm.newUsername.length > 32) {
      setLocalError("Никнейм не может превышать 32 символа");
      return;
    }

    try {
      await changeUsername(usernameForm.newUsername);
      setSuccessMessage("Никнейм успешно изменен");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setLocalError(error || "Ошибка при изменении никнейма");
    }
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        "Вы уверены? Это удалит ваш аккаунт навсегда. Это действие необратимо!",
      )
    ) {
      const confirmText = prompt(
        'Введите "удалить" для подтверждения удаления аккаунта:',
      );
      if (confirmText === "удалить") {
        setLocalError("");
        setSuccessMessage("");
        try {
          await deleteAccount();
          window.location.href = "/login";
        } catch (err) {
          setLocalError(error || "Ошибка при удалении аккаунта");
        }
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.settingsCard}>
        <div className={styles.header}>
          <div className={styles.avatar}>
            {user?.username.charAt(0).toUpperCase()}
          </div>
          <div className={styles.userInfo}>
            <h1>{user?.username}</h1>
            <p className={styles.email}>{user?.email}</p>
          </div>
        </div>

        <div className={styles.tabs}>
          <button
            className={`${styles.tabButton} ${
              activeTab === "profile" ? styles.active : ""
            }`}
            onClick={() => setActiveTab("profile")}
          >
            👤 Профиль
          </button>
          <button
            className={`${styles.tabButton} ${
              activeTab === "username" ? styles.active : ""
            }`}
            onClick={() => setActiveTab("username")}
          >
            ✏️ Никнейм
          </button>
          <button
            className={`${styles.tabButton} ${
              activeTab === "password" ? styles.active : ""
            }`}
            onClick={() => setActiveTab("password")}
          >
            🔒 Пароль
          </button>
        </div>

        {successMessage && (
          <div className={styles.successMessage}>{successMessage}</div>
        )}
        {localError && <div className={styles.errorMessage}>{localError}</div>}

        <div className={styles.tabContent}>
          {activeTab === "profile" && (
            <form onSubmit={handleProfileSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  disabled
                />
                <small>Email не может быть изменен</small>
              </div>
              <div className={styles.info}>
                <p>
                  <strong>Дата присоединения:</strong>
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("ru-RU")
                    : "Unknown"}
                </p>
                <p>
                  <strong>Статус:</strong> {user?.status || "offline"}
                </p>
              </div>
            </form>
          )}

          {activeTab === "username" && (
            <form onSubmit={handleUsernameSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="newUsername">Новый никнейм</label>
                <input
                  type="text"
                  id="newUsername"
                  value={usernameForm.newUsername}
                  onChange={(e) =>
                    setUsernameForm({
                      ...usernameForm,
                      newUsername: e.target.value,
                    })
                  }
                  minLength={3}
                  maxLength={32}
                />
                <small>{usernameForm.newUsername.length}/32 символов</small>
              </div>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={loading}
              >
                {loading ? "Изменение..." : "Изменить никнейм"}
              </button>
            </form>
          )}

          {activeTab === "password" && (
            <form onSubmit={handlePasswordSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="oldPassword">Текущий пароль</label>
                <input
                  type="password"
                  id="oldPassword"
                  value={passwordForm.oldPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      oldPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="newPassword">Новый пароль</label>
                <input
                  type="password"
                  id="newPassword"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  minLength={8}
                  required
                />
                <small>
                  Минимум 8 символов, включая заглавные, строчные буквы и цифры
                </small>
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="confirmPassword">Подтвердите пароль</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  minLength={8}
                  required
                />
              </div>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={loading}
              >
                {loading ? "Изменение..." : "Изменить пароль"}
              </button>
            </form>
          )}
        </div>

        <div className={styles.dangerZone}>
          <h3>⚠️ Опасная зона</h3>
          <p>Удаление аккаунта необратимо</p>
          <button
            onClick={handleDeleteAccount}
            className={styles.deleteBtn}
            disabled={loading}
          >
            {loading ? "Удаление..." : "Удалить аккаунт"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
