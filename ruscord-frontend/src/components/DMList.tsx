import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./DMList.module.css";

interface DM {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  lastMessage?: string;
  unread?: number;
}

interface DMListProps {
  dms: DM[];
  onSelectDM?: (dmId: string, userId: string) => void;
  loading?: boolean;
}

export const DMList: React.FC<DMListProps> = ({
  dms,
  onSelectDM,
  loading = false,
}) => {
  const handleDMClick = (dm: DM) => {
    if (onSelectDM) {
      onSelectDM(dm.id, dm.id);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <p>Загрузка ДМ...</p>
      </div>
    );
  }

  if (dms.length === 0) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>Нет личных сообщений</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Личные сообщения</h3>
      </div>
      <div className={styles.list}>
        {dms.map((dm) => (
          <div
            key={dm.id}
            className={styles.dmItem}
            onClick={() => handleDMClick(dm)}
          >
            <div className={styles.avatar}>
              {dm.avatar ? (
                <img src={dm.avatar} alt={dm.username} />
              ) : (
                dm.username[0].toUpperCase()
              )}
            </div>
            <div className={styles.info}>
              <p className={styles.username}>{dm.username}</p>
              {dm.lastMessage && (
                <p className={styles.lastMessage}>{dm.lastMessage}</p>
              )}
            </div>
            {dm.unread && dm.unread > 0 && (
              <div className={styles.badge}>{dm.unread}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DMList;
