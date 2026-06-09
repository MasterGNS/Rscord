import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Navbar.module.css";

interface NavbarProps {
  title?: string;
  onMenuClick?: () => void;
  rightContent?: React.ReactNode;
}

const Navbar: React.FC<NavbarProps> = ({
  title,
  onMenuClick,
  rightContent,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <div className={styles.left}>
          <button
            className={styles.menuBtn}
            onClick={() => {
              setIsOpen(!isOpen);
              onMenuClick?.();
            }}
          >
            ☰
          </button>
          <Link to="/" className={styles.logo}>
            Ruscord
          </Link>
          {title && <span className={styles.title}>{title}</span>}
        </div>

        <div className={styles.right}>{rightContent}</div>
      </div>
    </nav>
  );
};

export default Navbar;
