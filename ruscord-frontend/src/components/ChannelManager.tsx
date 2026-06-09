import React, { useState } from "react";
import styles from "./ChannelManager.module.css";

interface Channel {
  id: string;
  name: string;
  type: string;
  description?: string;
  guildId: string;
}

interface ChannelManagerProps {
  channels: Channel[];
  activeChannelId?: string;
  onSelectChannel: (channelId: string) => void;
  onCreateChannel: (
    name: string,
    type: string,
    description?: string,
  ) => Promise<void>;
  onDeleteChannel: (channelId: string) => Promise<void>;
  onEditChannel: (
    channelId: string,
    name: string,
    description?: string,
  ) => Promise<void>;
}

export const ChannelManager: React.FC<ChannelManagerProps> = ({
  channels,
  activeChannelId,
  onSelectChannel,
  onCreateChannel,
  onDeleteChannel,
  onEditChannel,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] = useState<"text" | "voice">(
    "text",
  );
  const [newChannelDescription, setNewChannelDescription] = useState("");
  const [editingChannelId, setEditingChannelId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;

    setIsLoading(true);
    try {
      await onCreateChannel(
        newChannelName,
        newChannelType,
        newChannelDescription,
      );
      setNewChannelName("");
      setNewChannelDescription("");
      setNewChannelType("text");
      setShowCreateForm(false);
    } catch (error) {
      console.error("Failed to create channel:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditChannel = async (channelId: string) => {
    setIsLoading(true);
    try {
      await onEditChannel(channelId, editName, editDescription);
      setEditingChannelId(null);
      setEditName("");
      setEditDescription("");
    } catch (error) {
      console.error("Failed to edit channel:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteChannel = async (channelId: string) => {
    if (confirm("Вы уверены, что хотите удалить этот канал?")) {
      setIsLoading(true);
      try {
        await onDeleteChannel(channelId);
      } catch (error) {
        console.error("Failed to delete channel:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const textChannels = channels.filter((ch) => ch.type === "text");
  const voiceChannels = channels.filter((ch) => ch.type === "voice");

  return (
    <div className={styles.channelManager}>
      {textChannels.length > 0 && (
        <div className={styles.sectionGroup}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>📝 Текстовые каналы</span>
            <button
              className={styles.addBtn}
              onClick={() => {
                setShowCreateForm(true);
                setNewChannelType("text");
              }}
              title="Создать текстовый канал"
            >
              +
            </button>
          </div>
          {textChannels.map((channel) => (
            <div key={channel.id} className={styles.channelItemWrapper}>
              {editingChannelId === channel.id ? (
                <div className={styles.editForm}>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Название"
                  />
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Описание"
                  />
                  <div className={styles.editActions}>
                    <button
                      onClick={() => handleEditChannel(channel.id)}
                      disabled={isLoading}
                    >
                      Сохранить
                    </button>
                    <button onClick={() => setEditingChannelId(null)}>
                      Отмена
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className={`${styles.channelItem} ${
                      channel.id === activeChannelId ? styles.active : ""
                    }`}
                    onClick={() => onSelectChannel(channel.id)}
                  >
                    <span className={styles.channelIcon}>#</span>
                    <div className={styles.channelInfo}>
                      <div className={styles.channelName}>{channel.name}</div>
                      {channel.description && (
                        <div className={styles.channelDesc}>
                          {channel.description}
                        </div>
                      )}
                    </div>
                  </div>
                  {channel.id === activeChannelId && (
                    <div className={styles.channelActions}>
                      <button
                        onClick={() => {
                          setEditingChannelId(channel.id);
                          setEditName(channel.name);
                          setEditDescription(channel.description || "");
                        }}
                        className={styles.iconBtn}
                        title="Редактировать"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteChannel(channel.id)}
                        className={styles.iconBtn}
                        title="Удалить"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {voiceChannels.length > 0 && (
        <div className={styles.sectionGroup}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>🎙️ Голосовые каналы</span>
            <button
              className={styles.addBtn}
              onClick={() => {
                setShowCreateForm(true);
                setNewChannelType("voice");
              }}
              title="Создать голосовой канал"
            >
              +
            </button>
          </div>
          {voiceChannels.map((channel) => (
            <div key={channel.id} className={styles.channelItemWrapper}>
              {editingChannelId === channel.id ? (
                <div className={styles.editForm}>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Название"
                  />
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Описание"
                  />
                  <div className={styles.editActions}>
                    <button
                      onClick={() => handleEditChannel(channel.id)}
                      disabled={isLoading}
                    >
                      Сохранить
                    </button>
                    <button onClick={() => setEditingChannelId(null)}>
                      Отмена
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className={`${styles.channelItem} ${
                      channel.id === activeChannelId ? styles.active : ""
                    }`}
                    onClick={() => onSelectChannel(channel.id)}
                  >
                    <span className={styles.channelIcon}>🎙️</span>
                    <div className={styles.channelInfo}>
                      <div className={styles.channelName}>{channel.name}</div>
                      {channel.description && (
                        <div className={styles.channelDesc}>
                          {channel.description}
                        </div>
                      )}
                    </div>
                  </div>
                  {channel.id === activeChannelId && (
                    <div className={styles.channelActions}>
                      <button
                        onClick={() => {
                          setEditingChannelId(channel.id);
                          setEditName(channel.name);
                          setEditDescription(channel.description || "");
                        }}
                        className={styles.iconBtn}
                        title="Редактировать"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteChannel(channel.id)}
                        className={styles.iconBtn}
                        title="Удалить"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {channels.length === 0 && !showCreateForm && (
        <div className={styles.emptyState}>
          <p>Нет каналов</p>
          <div className={styles.emptyActions}>
            <button
              className={styles.createChannelBtn}
              onClick={() => {
                setShowCreateForm(true);
                setNewChannelType("text");
              }}
            >
              + Создать текстовый канал
            </button>
            <button
              className={styles.createChannelBtn}
              onClick={() => {
                setShowCreateForm(true);
                setNewChannelType("voice");
              }}
            >
              + Создать голосовой канал
            </button>
          </div>
        </div>
      )}

      {showCreateForm && (
        <form className={styles.createForm} onSubmit={handleCreateChannel}>
          <div className={styles.formGroup}>
            <label>Тип канала</label>
            <select
              value={newChannelType}
              onChange={(e) =>
                setNewChannelType(e.target.value as "text" | "voice")
              }
            >
              <option value="text">Текстовый</option>
              <option value="voice">Голосовой</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Название</label>
            <input
              type="text"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              placeholder="Название канала"
              autoFocus
            />
          </div>
          <div className={styles.formGroup}>
            <label>Описание (опционально)</label>
            <input
              type="text"
              value={newChannelDescription}
              onChange={(e) => setNewChannelDescription(e.target.value)}
              placeholder="Описание канала"
            />
          </div>
          <div className={styles.formActions}>
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Создание..." : "Создать"}
            </button>
            <button type="button" onClick={() => setShowCreateForm(false)}>
              Отмена
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
