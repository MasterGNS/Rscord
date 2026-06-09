import React, { useState } from "react";
import { User } from "../types";
import styles from "./UserListPanel.module.css";

interface UserListPanelProps {
  users: User[];
  currentUserId?: string;
  onUserSelect?: (user: User) => void;
}

const UserListPanel: React.FC<UserListPanelProps> = ({
  users,
  currentUserId,
  onUserSelect,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className={styles.userListPanel}>
      <div className={styles.header}>
        <h3>Участники ({users.length})</h3>
      </div>

      <div className={styles.searchBox}>
        <input
          type="text"
          placeholder="Поиск пользователя..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      <div className={styles.userList}>
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className={`${styles.userItem} ${user.id === currentUserId ? styles.currentUser : ""}`}
            onClick={() => onUserSelect?.(user)}
          >
            <div className={styles.avatar}>
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className={styles.userInfo}>
              <div className={styles.username}>
                {user.username}
                {user.id === currentUserId && (
                  <span className={styles.badge}> (Вы)</span>
                )}
              </div>
              <div className={styles.status}>
                <span className={styles.statusDot}></span>
                {user.lastSeenAt ? "В сети" : "Офлайн"}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserListPanel;
