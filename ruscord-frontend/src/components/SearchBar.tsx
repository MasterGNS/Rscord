import React, { useState } from "react";
import styles from "./SearchBar.module.css";

interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  onClear?: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "Поиск сообщений...",
  onSearch,
  onClear,
}) => {
  const [query, setQuery] = useState("");

  const handleChange = (value: string) => {
    setQuery(value);
    onSearch(value);
  };

  const handleClear = () => {
    setQuery("");
    onClear?.();
  };

  return (
    <div className={styles.searchBar}>
      <div className={styles.inputWrapper}>
        <span className={styles.icon}>🔍</span>
        <input
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          className={styles.input}
        />
        {query && (
          <button
            className={styles.clearBtn}
            onClick={handleClear}
            title="Очистить"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
