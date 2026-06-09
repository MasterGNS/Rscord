import React, { useState, useEffect } from "react";
import { searchAPI } from "../services/api";
import Modal from "./Modal";
import styles from "./SearchModal.module.css";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "users" | "channels";
  guildId?: string;
  onSelect?: (item: any) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  type,
  guildId,
  onSelect,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.trim().length === 0) {
      setResults([]);
      return;
    }

    const search = async () => {
      setLoading(true);
      try {
        if (type === "users") {
          const { data } = await searchAPI.searchUsers(query);
          setResults(data.users || []);
        } else if (type === "channels" && guildId) {
          const { data } = await searchAPI.searchChannels(guildId, query);
          setResults(data || []);
        }
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(search, 300);
    return () => clearTimeout(debounceTimer);
  }, [query, type, guildId]);

  const handleSelect = (item: any) => {
    if (onSelect) {
      onSelect(item);
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.container}>
        <h2>Поиск {type === "users" ? "пользователей" : "каналов"}</h2>
        <input
          type="text"
          placeholder={`Введите имя ${type === "users" ? "пользователя" : "канала"}...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={styles.input}
          autoFocus
        />

        <div className={styles.results}>
          {loading && <p>Поиск...</p>}
          {!loading && results.length === 0 && query && (
            <p>Результатов не найдено</p>
          )}
          {!loading && results.length === 0 && !query && (
            <p>Начните вводить для поиска</p>
          )}

          {results.map((item: any) => (
            <div key={item.id} className={styles.resultItem}>
              <div
                className={styles.itemContent}
                onClick={() => handleSelect(item)}
              >
                {type === "users" ? (
                  <>
                    <span className={styles.avatar}>
                      {item.avatar ? (
                        <img src={item.avatar} alt={item.username} />
                      ) : (
                        item.username[0].toUpperCase()
                      )}
                    </span>
                    <div className={styles.itemInfo}>
                      <p className={styles.itemName}>{item.username}</p>
                      <p className={styles.itemEmail}>{item.email}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <span className={styles.channelIcon}>
                      {item.type === "VOICE" ? "🎙️" : "#"}
                    </span>
                    <div className={styles.itemInfo}>
                      <p className={styles.itemName}>{item.name}</p>
                    </div>
                  </>
                )}
              </div>
              {type === "users" && (
                <button
                  className={styles.actionBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(item);
                  }}
                  title="Отправить сообщение"
                >
                  💬
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};

export default SearchModal;
