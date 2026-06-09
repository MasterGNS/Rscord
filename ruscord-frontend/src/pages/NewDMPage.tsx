import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dmAPI, searchAPI } from "../services/api";
import styles from "./NewDMPage.module.css";

const NewDMPage: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setUsers([]);
      return;
    }

    const searchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await searchAPI.searchUsers(searchQuery);
        setUsers(response.data.users || []);
      } catch (err: any) {
        setError("Ошибка при поиске пользователей");
        console.error("Failed to search users:", err);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchUsers, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const handleCreateDM = async (userId: string) => {
    try {
      const response = await dmAPI.createDM(userId);
      navigate(`/dms/${response.data.dm.id}`);
    } catch (err) {
      console.error("Failed to create DM:", err);
      setError("Ошибка при создании личного сообщения");
    }
  };

  return (
    <div className={styles.newDMContainer}>
      <div className={styles.newDMModal}>
        <div className={styles.modalHeader}>
          <h2>Выберите пользователя</h2>
          <button className={styles.closeBtn} onClick={() => navigate("/dms")}>
            ✕
          </button>
        </div>

        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Поиск по имени или email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
            autoFocus
          />
        </div>

        <div className={styles.usersList}>
          {error && <p className={styles.error}>{error}</p>}

          {loading && <p className={styles.loading}>Загрузка...</p>}

          {!loading && users.length === 0 && searchQuery && (
            <p className={styles.noResults}>Пользователи не найдены</p>
          )}

          {!loading &&
            searchQuery &&
            users.map((user) => (
              <div key={user.id} className={styles.userItem}>
                <div className={styles.userInfo}>
                  <div className={styles.avatar}>
                    {user.username?.charAt(0).toUpperCase() || "?"}
                  </div>
                  <div className={styles.details}>
                    <div className={styles.username}>{user.username}</div>
                    <div className={styles.email}>{user.email}</div>
                  </div>
                </div>
                <button
                  className={styles.selectBtn}
                  onClick={() => handleCreateDM(user.id)}
                >
                  Написать
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default NewDMPage;
