import React, { useState } from "react";
import styles from "./Modal.module.css";
import { searchAPI } from "../services/api";

interface ModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  children?: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
  title,
  isOpen,
  onClose,
  children,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{title}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ✕
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;

interface CreateGuildModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    name: string,
    description?: string,
    isPrivate?: boolean,
  ) => Promise<void>;
}

export const CreateGuildModal: React.FC<CreateGuildModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(name, description, isPrivate);
      setName("");
      setDescription("");
      setIsPrivate(false);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      title="Создать сервер"
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="name">Имя сервера</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Мой сервер"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="description">Описание (опционально)</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание сервера..."
            rows={3}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="isPrivate">
            <input
              id="isPrivate"
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
            />{" "}
            Приватный сервер
          </label>
          <small>Приватные серверы требуют приглашения для присоединения</small>
        </div>

        <div className={styles.formActions}>
          <button type="button" onClick={onClose} className={styles.cancelBtn}>
            Отмена
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className={styles.submitBtn}
          >
            {isLoading ? "Создание..." : "Создать"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

interface CreateChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, type: string, description?: string) => Promise<void>;
}

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState("");
  const [type, setType] = useState("text");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(name, type, description);
      setName("");
      setDescription("");
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      title="Создать канал"
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="name">Имя канала</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="новый-канал"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="type">Тип канала</label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="text">Текстовый</option>
            <option value="voice">Голосовой</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="description">Описание (опционально)</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание канала..."
            rows={3}
          />
        </div>

        <div className={styles.formActions}>
          <button type="button" onClick={onClose} className={styles.cancelBtn}>
            Отмена
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className={styles.submitBtn}
          >
            {isLoading ? "Создание..." : "Создать"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

interface InviteMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  guildId: string;
  guildName: string;
  onSendInvitation: (userId: string) => Promise<void>;
}

export const InviteMembersModal: React.FC<InviteMembersModalProps> = ({
  isOpen,
  onClose,
  guildId,
  guildName,
  onSendInvitation,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedUsername, setSelectedUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<
    Array<{ id: string; username: string; email: string }>
  >([]);
  const [showResults, setShowResults] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setSuccessMessage("");
    setErrorMessage("");

    if (!query.trim()) {
      setShowResults(false);
      setSearchResults([]);
      return;
    }

    try {
      const response = await searchAPI.searchUsers(query, 10);
      setSearchResults(response.data);
      setShowResults(true);
    } catch (error) {
      setErrorMessage("Ошибка при поиске пользователей");
    }
  };

  const handleSelectUser = (userId: string, username: string) => {
    setSelectedUserId(userId);
    setSelectedUsername(username);
    setShowResults(false);
    setSearchQuery("");
  };

  const handleSendInvitation = async () => {
    if (!selectedUserId) {
      setErrorMessage("Пожалуйста, выберите пользователя");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await onSendInvitation(selectedUserId);
      setSuccessMessage(
        `Приглашение отправлено пользователю ${selectedUsername}!`,
      );
      setSelectedUserId("");
      setSelectedUsername("");
      setTimeout(() => {
        setSuccessMessage("");
        onClose();
      }, 2000);
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        "Ошибка при отправке приглашения. Проверьте, что пользователь не является членом сервера";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>📧 Пригласить в {guildName}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ✕
          </button>
        </div>
        <div className={styles.modalBody}>
          <div className={styles.formGroup}>
            <label>Поиск пользователя</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Введите имя или email пользователя..."
              className={styles.input}
            />
          </div>

          {showResults && searchResults.length > 0 && (
            <div className={styles.searchResults}>
              {searchResults.map((user) => (
                <div
                  key={user.id}
                  className={styles.searchResult}
                  onClick={() => handleSelectUser(user.id, user.username)}
                >
                  <div className={styles.userInfo}>
                    <div className={styles.userName}>{user.username}</div>
                    <div className={styles.userEmail}>{user.email}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedUsername && (
            <div className={styles.selectedUser}>
              <div className={styles.checkmark}>✓</div>
              <div className={styles.selectedUserInfo}>
                <strong>Выбран: {selectedUsername}</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedUserId("");
                  setSelectedUsername("");
                }}
                className={styles.removeBtn}
              >
                ✕
              </button>
            </div>
          )}

          {successMessage && (
            <div className={styles.successMessage}>{successMessage}</div>
          )}
          {errorMessage && (
            <div className={styles.errorMessage}>{errorMessage}</div>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleSendInvitation}
              disabled={isLoading || !selectedUserId}
              className={styles.submitBtn}
            >
              {isLoading ? "Отправка..." : "Отправить приглашение"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
