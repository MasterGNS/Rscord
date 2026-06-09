import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { dmAPI, channelsAPI } from "../services/api";
import { messageSocketService } from "../services/socket";
import Message from "../components/Message";
import styles from "./DMPage.module.css";

const DMPage: React.FC = () => {
  const { dmId } = useParams();
  const navigate = useNavigate();
  const { user, accessToken } = useAuthStore();

  const [dms, setDms] = useState<any[]>([]);
  const [currentDM, setCurrentDM] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [otherUser, setOtherUser] = useState<any>(null);

  // Загрузить список ДМ
  useEffect(() => {
    const loadDMs = async () => {
      try {
        const response = await dmAPI.getDMs();
        const dmsList = response.data.dms || [];
        setDms(dmsList);

        if (dmId) {
          const dm = dmsList.find((d: any) => d.id === dmId);
          if (dm) {
            setCurrentDM(dm);
            // Backend возвращает объект DM с username другого пользователя
            setOtherUser({
              username: dm.username,
              email: dm.email,
              avatar: dm.avatar,
            });
          }
        }
      } catch (err) {
        console.error("Failed to load DMs:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDMs();
  }, [dmId, user?.id]);

  // Загрузить сообщения текущего ДМ
  useEffect(() => {
    if (!currentDM?.id) return;

    const loadMessages = async () => {
      setIsLoadingMessages(true);
      try {
        const response = await dmAPI.getDMMessages(currentDM.id, 50, 0);
        setMessages(response.data || []);
      } catch (err) {
        console.error("Failed to load DM messages:", err);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    loadMessages();
  }, [currentDM?.id]);

  // Подписаться на сообщения
  useEffect(() => {
    if (!accessToken) return;

    // Подключиться к socket если еще не подключены
    messageSocketService.connect(accessToken);
  }, [accessToken]);

  // Подписаться на новые сообщения в текущем ДМ
  useEffect(() => {
    if (!currentDM?.id) return;

    const handleNewMessage = (message: any) => {
      if (message.channelId === currentDM.id) {
        setMessages((prev) => [...prev, message]);
      }
    };

    messageSocketService.on("message", handleNewMessage);

    return () => {
      messageSocketService.off("message", handleNewMessage);
    };
  }, [currentDM?.id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !currentDM?.id) return;

    try {
      const newMessage = await dmAPI.sendDMMessage(currentDM.id, messageText);
      setMessages([...messages, newMessage.data]);
      setMessageText("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const handleCreateDM = async (userId: string) => {
    try {
      const response = await dmAPI.createDM(userId);
      const dmChannel = response.data.dm;
      const existingDM = dms.find((dm) => dm.id === dmChannel.id);
      if (!existingDM) {
        setDms([...dms, dmChannel]);
      }
      navigate(`/dms/${dmChannel.id}`);
    } catch (err) {
      console.error("Failed to create DM:", err);
    }
  };

  const handleSelectDM = (dm: any) => {
    setCurrentDM(dm);
    navigate(`/dms/${dm.id}`);
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка...</div>;
  }

  return (
    <div className={styles.dmContainer}>
      <aside className={styles.dmSidebar}>
        <div className={styles.dmHeader}>
          <h2>Личные сообщения</h2>
          <button
            className={styles.newDMBtn}
            onClick={() => navigate("/dms/new")}
            title="Новое сообщение"
          >
            ✏️
          </button>
        </div>

        <div className={styles.dmList}>
          {dms.length === 0 ? (
            <p className={styles.emptyText}>Нет личных сообщений</p>
          ) : (
            dms.map((dm) => {
              return (
                <div
                  key={dm.id}
                  className={`${styles.dmItem} ${
                    currentDM?.id === dm.id ? styles.active : ""
                  }`}
                  onClick={() => handleSelectDM(dm)}
                >
                  <div className={styles.dmAvatar}>
                    {dm.username?.charAt(0).toUpperCase() || "?"}
                  </div>
                  <div className={styles.dmInfo}>
                    <div className={styles.dmName}>
                      {dm.username || "Unknown"}
                    </div>
                    <div className={styles.dmPreview}>
                      {dm.lastMessage || "Нет сообщений"}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className={styles.dmUserCard}>
          <div className={styles.dmUserAvatar}>
            {user?.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className={styles.dmUserName}>{user?.username}</div>
            <div className={styles.dmUserEmail}>{user?.email}</div>
          </div>
        </div>
      </aside>

      <main className={styles.dmContent}>
        {currentDM ? (
          <>
            <div className={styles.dmChatHeader}>
              <h2>@{otherUser?.username || "Unknown"}</h2>
              <button className={styles.backBtn} onClick={() => navigate(-1)}>
                ← Назад
              </button>
            </div>

            <div className={styles.dmMessages}>
              {isLoadingMessages ? (
                <p>Загрузка сообщений...</p>
              ) : messages.length === 0 ? (
                <p className={styles.emptyMessages}>
                  Нет сообщений. Начните разговор!
                </p>
              ) : (
                messages.map((msg) => (
                  <Message
                    key={msg.id}
                    message={msg}
                    currentUserId={user?.id}
                  />
                ))
              )}
            </div>

            <form className={styles.dmInputForm} onSubmit={handleSendMessage}>
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Напишите сообщение..."
                className={styles.dmInput}
              />
              <button
                type="submit"
                className={styles.sendBtn}
                disabled={!messageText.trim()}
              >
                Отправить
              </button>
            </form>
          </>
        ) : (
          <div className={styles.emptyState}>
            <p>Выберите или создайте личное сообщение</p>
            <button
              className={styles.createDMBtn}
              onClick={() => navigate("/dms/new")}
            >
              + Новое сообщение
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default DMPage;
