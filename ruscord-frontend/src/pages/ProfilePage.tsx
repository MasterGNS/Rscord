import React from "react";
import { useProfile } from "../hooks/useProfile";
import styles from "./Profile.module.css";

const ProfilePage: React.FC = () => {
  const { user, updateProfile, deleteAccount } = useProfile();
  const [isEditing, setIsEditing] = React.useState(false);
  const [formData, setFormData] = React.useState({
    username: user?.username || "",
    email: user?.email || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  const handleDelete = async () => {
    if (confirm("Вы уверены? Это удалит ваш аккаунт навсегда.")) {
      try {
        await deleteAccount();
      } catch (err) {
        console.error("Failed to delete account:", err);
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.avatar}>
            {user?.username.charAt(0).toUpperCase()}
          </div>
          <h1>{user?.username}</h1>
          <p className={styles.email}>{user?.email}</p>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label>Имя пользователя</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
              />
            </div>
            <div className={styles.formGroup}>
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>
            <div className={styles.actions}>
              <button type="submit" className={styles.submitBtn}>
                Сохранить
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className={styles.cancelBtn}
              >
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.info}>
            <div className={styles.infoItem}>
              <span className={styles.label}>Статус</span>
              <span className={styles.value}>{user?.status || "offline"}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Дата присоединения</span>
              <span className={styles.value}>
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("ru-RU")
                  : "Unknown"}
              </span>
            </div>
            <div className={styles.actions}>
              <button
                onClick={() => setIsEditing(true)}
                className={styles.editBtn}
              >
                Редактировать
              </button>
              <button onClick={handleDelete} className={styles.deleteBtn}>
                Удалить аккаунт
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
