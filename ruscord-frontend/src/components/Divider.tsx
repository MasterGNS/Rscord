import React from "react";
import styles from "./Divider.module.css";

interface DividerProps {
  variant?: "horizontal" | "vertical";
  spacing?: "xs" | "sm" | "md" | "lg";
}

const Divider: React.FC<DividerProps> = ({
  variant = "horizontal",
  spacing = "md",
}) => {
  return (
    <div
      className={`${styles.divider} ${styles[variant]} ${styles[spacing]}`}
    />
  );
};

export default Divider;
