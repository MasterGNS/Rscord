import React, { useState } from "react";
import { Message } from "../types";
import { formatMessageTime } from "../utils/format";
import styles from "./Message.module.css";

interface MessageProps {
  message: Message;
  onDelete?: (messageId: string) => void;
  onEdit?: (messageId: string, content: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
  isOwnMessage?: boolean;
}

const MessageComponent: React.FC<MessageProps> = ({
  message,
  onDelete,
  onEdit,
  onReact,
  isOwnMessage,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showActions, setShowActions] = useState(false);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onEdit && editContent.trim()) {
      await onEdit(message.id, editContent);
      setIsEditing(false);
    }
  };

  const emojis = ["😀", "😂", "❤️", "👍", "🔥", "👎", "🎉"];

  return (
    <div
      className={styles.messageContainer}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={styles.messageAvatar}>
        {message.author?.username?.charAt(0).toUpperCase() || "?"}
      </div>

      <div className={styles.messageBody}>
        <div className={styles.messageHeader}>
          <span className={styles.messageAuthor}>
            {message.author?.username}
          </span>
          <span className={styles.messageTime}>
            {formatMessageTime(message.createdAt)}
          </span>
        </div>

        {isEditing ? (
          <form onSubmit={handleEditSubmit} className={styles.editForm}>
            <input
              type="text"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              autoFocus
            />
            <div className={styles.editActions}>
              <button type="submit">Сохранить</button>
              <button onClick={() => setIsEditing(false)}>Отмена</button>
            </div>
          </form>
        ) : (
          <>
            <p className={styles.messageText}>{message.content}</p>
            {message.reactions && message.reactions.length > 0 && (
              <div className={styles.reactions}>
                {message.reactions.map((reaction) => (
                  <span key={reaction.id} className={styles.reaction}>
                    {reaction.emoji}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showActions && (
        <div className={styles.actions}>
          <div className={styles.emojiPicker}>
            {emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => onReact?.(message.id, emoji)}
                className={styles.emojiBtn}
              >
                {emoji}
              </button>
            ))}
          </div>

          {isOwnMessage && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className={styles.actionBtn}
                title="Редактировать"
              >
                ✏️
              </button>
              <button
                onClick={() => onDelete?.(message.id)}
                className={styles.actionBtn}
                title="Удалить"
              >
                🗑️
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageComponent;
