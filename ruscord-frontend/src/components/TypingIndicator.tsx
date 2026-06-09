import React from "react";
import styles from "./TypingIndicator.module.css";

interface TypingIndicatorProps {
  users: string[];
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ users }) => {
  if (!users.length) return null;

  const displayText =
    users.length === 1
      ? `${users[0]} печатает...`
      : `${users.slice(0, 2).join(", ")}${users.length > 2 ? " и ещё" : ""} печатают...`;

  return (
    <div className={styles.typingIndicator}>
      <div className={styles.dots}>
        <span></span>
        <span></span>
        <span></span>
      </div>
      <span className={styles.text}>{displayText}</span>
    </div>
  );
};

export default TypingIndicator;
