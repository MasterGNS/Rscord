import React from "react";
import styles from "./NotificationBadge.module.css";

interface NotificationBadgeProps {
  count: number;
  variant?: "primary" | "danger" | "warning";
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count,
  variant = "primary",
}) => {
  if (count === 0) return null;

  const displayCount = count > 99 ? "99+" : count;

  return (
    <span className={`${styles.badge} ${styles[variant]}`}>{displayCount}</span>
  );
};

export default NotificationBadge;
