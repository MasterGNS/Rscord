import React, { useState } from "react";
import styles from "./GuildSelector.module.css";

interface Guild {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

interface GuildSelectorProps {
  guilds: Guild[];
  selectedGuildId?: string;
  onSelectGuild: (guildId: string) => void;
  onCreateGuild: () => void;
  onSearchGuild: (query: string) => Promise<void>;
  onNavigateToDMs?: () => void;
}

export const GuildSelector: React.FC<GuildSelectorProps> = ({
  guilds,
  selectedGuildId,
  onSelectGuild,
  onCreateGuild,
  onSearchGuild,
  onNavigateToDMs,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Guild[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setShowSearchResults(false);
      return;
    }

    setIsSearching(true);
    setShowSearchResults(true);
    try {
      await onSearchGuild(query);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (guild: Guild) => {
    onSelectGuild(guild.id);
    setSearchQuery("");
    setShowSearchResults(false);
  };

  if (guilds.length === 0) {
    return (
      <div className={styles.guildSelector}>
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🏰</div>
          <h3 className={styles.emptyTitle}>Нет серверов</h3>
          <p className={styles.emptyText}>
            Создайте новый сервер или присоединитесь к существующему
          </p>
          <div className={styles.searchSection}>
            <div className={styles.searchContainer}>
              <input
                type="text"
                placeholder="Поиск по названию сервера..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            {showSearchResults && isSearching && (
              <div className={styles.loadingState}>
                <span className={styles.spinner}></span>
                Поиск...
              </div>
            )}
            {showSearchResults && !isSearching && searchResults.length > 0 && (
              <div className={styles.searchResults}>
                {searchResults.map((guild) => (
                  <div
                    key={guild.id}
                    className={styles.searchResult}
                    onClick={() => handleSelectSearchResult(guild)}
                  >
                    <div className={styles.guildIcon}>
                      {guild.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className={styles.guildName}>{guild.name}</div>
                      {guild.description && (
                        <div className={styles.guildDesc}>
                          {guild.description}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className={styles.createBtn} onClick={onCreateGuild}>
            + Создать новый сервер
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.guildSelector}>
      <div className={styles.guildList}>
        <button
          className={styles.dmButton}
          onClick={onNavigateToDMs}
          title="Личные сообщения"
        >
          💬
        </button>
        {guilds.map((guild) => (
          <button
            key={guild.id}
            className={`${styles.guildButton} ${
              guild.id === selectedGuildId ? styles.active : ""
            }`}
            onClick={() => onSelectGuild(guild.id)}
            title={guild.name}
          >
            <div className={styles.guildIcon}>
              {guild.name.charAt(0).toUpperCase()}
            </div>
            {guild.id === selectedGuildId && (
              <div className={styles.indicator}></div>
            )}
          </button>
        ))}
        <button
          className={styles.addGuildBtn}
          onClick={onCreateGuild}
          title="Добавить сервер"
        >
          +
        </button>
      </div>
    </div>
  );
};
