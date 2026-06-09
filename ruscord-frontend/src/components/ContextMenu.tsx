import React, { useEffect, useRef } from "react";
import styles from "./ContextMenu.module.css";

export interface ContextMenuOption {
  label: string;
  icon?: string;
  onClick: () => void;
  variant?: "default" | "danger";
}

interface ContextMenuProps {
  options: ContextMenuOption[];
  x: number;
  y: number;
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({
  options,
  x,
  y,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className={styles.contextMenu}
      style={{
        top: `${y}px`,
        left: `${x}px`,
      }}
    >
      {options.map((option, index) => (
        <button
          key={index}
          className={`${styles.option} ${styles[option.variant || "default"]}`}
          onClick={() => {
            option.onClick();
            onClose();
          }}
        >
          {option.icon && <span className={styles.icon}>{option.icon}</span>}
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ContextMenu;
