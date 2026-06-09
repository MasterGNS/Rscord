import React from "react";
import styles from "./Card.module.css";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
  variant?: "default" | "outlined" | "elevated";
}

const Card: React.FC<CardProps> = ({
  children,
  className,
  onClick,
  interactive = false,
  variant = "default",
}) => {
  return (
    <div
      className={`${styles.card} ${styles[variant]} ${interactive ? styles.interactive : ""} ${className || ""}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;
