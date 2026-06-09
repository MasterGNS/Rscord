import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { useGuildStore } from "../stores/guildStore";
import { useChannelStore } from "../stores/channelStore";
import { useMessages } from "../hooks/useMessages";
import { useVoice } from "../hooks/useVoice";
import { useGuilds } from "../hooks/useGuilds";
import { useChannels } from "../hooks/useChannels";
import { useReactions } from "../hooks/useReactions";
import { messageSocketService, voiceSocketService } from "../services/socket";
import Message from "../components/Message";
import VoiceRoom from "../components/VoiceRoom";
import { CreateGuildModal, CreateChannelModal } from "../components/Modal";
import styles from "./MainLayout.module.css";

const MainLayout: React.FC = () => {
  const { guildId, channelId } = useParams();
  const navigate = useNavigate();
  const { user, accessToken, setUser, setIsAuthenticated, setAccessToken } =
    useAuthStore();
  const { guilds } = useGuildStore();
  const { channels, currentChannel } = useChannelStore();

  const activeGuildId = guildId || guilds[0]?.id || "";
  const activeChannelId = channelId || channels[0]?.id || "";

  const [messageText, setMessageText] = useState("");
  const [showCreateGuildModal, setShowCreateGuildModal] = useState(false);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "voice">("chat");

  const { messages, sendMessage, deleteMessage, editMessage } = useMessages(
    activeGuildId,
    activeChannelId,
  );
  const {
    isInVoiceChannel,
    joinVoiceRoom,
    leaveVoiceRoom,
    voiceParticipants,
    isAudioEnabled,
    isVideoEnabled,
    toggleAudio,
    toggleVideo,
  } = useVoice(activeChannelId);
  const { createGuild } = useGuilds();
  const { createChannel } = useChannels(activeGuildId);
  const { addReaction } = useReactions(activeGuildId, activeChannelId);

  useEffect(() => {
    if (accessToken) {
      messageSocketService.connect(accessToken);
      voiceSocketService.connect(accessToken);
    }

    return () => {
      messageSocketService.disconnect();
      voiceSocketService.disconnect();
    };
  }, [accessToken]);

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeGuildId || !activeChannelId) return;
    await sendMessage(messageText);
    setMessageText("");
  };

  const handleCreateGuild = async (name: string, description?: string) => {
    try {
      const newGuild = await createGuild(name, description);
      navigate(`/guilds/${newGuild.id}`);
    } catch (err) {
      console.error("Failed to create guild:", err);
    }
  };

  const handleCreateChannel = async (
    name: string,
    type: string,
    description?: string,
  ) => {
    try {
      await createChannel(name, type, description);
    } catch (err) {
      console.error("Failed to create channel:", err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setAccessToken(null);
    navigate("/login");
  };

  const currentGuild = guilds.find((g) => g.id === activeGuildId);

  return (
    <div className={styles.appShell}>
      {/* Server List */}
      <aside className={styles.serverList}>
        <Link to="/" className={styles.brand}>
          R
        </Link>
        <div className={styles.serverItems}>
          {guilds.map((guild) => (
            <Link
              key={guild.id}
              to={`/guilds/${guild.id}`}
              className={`${styles.serverItem} ${
                guild.id === activeGuildId ? styles.activeServer : ""
              }`}
              title={guild.name}
            >
              {guild.name.charAt(0).toUpperCase()}
            </Link>
          ))}
        </div>
        <button
          className={styles.addServerBtn}
          onClick={() => setShowCreateGuildModal(true)}
          title="Создать сервер"
        >
          +
        </button>
      </aside>

      {/* Guild Sidebar */}
      <aside className={styles.guildSidebar}>
        <div className={styles.guildHeader}>
          <div>
            <div className={styles.guildTitle}>
              {currentGuild?.name || "Сервер"}
            </div>
            <div className={styles.guildSubtitle}>Каналы и чат</div>
          </div>
          <button
            className={styles.logoutBtn}
            onClick={handleLogout}
            title="Выйти"
          >
            🚪
          </button>
        </div>

        <div className={styles.channelSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>Каналы</div>
            <button
              className={styles.addBtn}
              onClick={() => setShowCreateChannelModal(true)}
              title="Создать канал"
            >
              +
            </button>
          </div>
          <div className={styles.channelList}>
            {channels.map((channel) => (
              <Link
                key={channel.id}
                to={`/guilds/${activeGuildId}/${channel.id}`}
                className={`${styles.channelItem} ${
                  channel.id === activeChannelId ? styles.activeChannel : ""
                }`}
                title={channel.name}
              >
                {channel.type === "voice" ? "🎤" : "#"} {channel.name}
              </Link>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.mainPanel}>
        {activeTab === "chat" ? (
          <>
            <header className={styles.channelHeader}>
              <div>
                <div className={styles.channelName}>
                  {currentChannel?.type === "voice" ? "🎤" : "#"}{" "}
                  {currentChannel?.name || "Выберите канал"}
                </div>
                {currentChannel?.description && (
                  <div className={styles.channelMeta}>
                    {currentChannel.description}
                  </div>
                )}
              </div>
              <div className={styles.channelActions}>
                <button
                  className={`${styles.tabBtn} ${activeTab === "chat" ? styles.activeTab : ""}`}
                  onClick={() => setActiveTab("chat")}
                >
                  💬
                </button>
                <button
                  className={`${styles.tabBtn} ${activeTab === "voice" ? styles.activeTab : ""}`}
                  onClick={() => setActiveTab("voice")}
                >
                  🎧
                </button>
              </div>
            </header>

            <section className={styles.messageArea}>
              {messages.length === 0 ? (
                <div className={styles.emptyState}>
                  <p>Нет сообщений</p>
                  <p className={styles.emptyHint}>Начните разговор</p>
                </div>
              ) : (
                messages.map((message) => (
                  <Message
                    key={message.id}
                    message={message}
                    isOwnMessage={message.userId === user?.id}
                    onDelete={deleteMessage}
                    onEdit={editMessage}
                    onReact={addReaction}
                  />
                ))
              )}
            </section>

            <form
              className={styles.messageInputSection}
              onSubmit={handleSendMessage}
            >
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Напишите сообщение..."
                className={styles.messageInput}
              />
              <button type="submit" className={styles.sendButton}>
                Отправить
              </button>
            </form>
          </>
        ) : (
          <VoiceRoom
            participants={voiceParticipants}
            isInVoiceChannel={isInVoiceChannel}
            isAudioEnabled={isAudioEnabled}
            isVideoEnabled={isVideoEnabled}
            isSpeaking={false}
            onJoin={joinVoiceRoom}
            onLeave={leaveVoiceRoom}
            onToggleAudio={toggleAudio}
            onToggleVideo={toggleVideo}
          />
        )}
      </main>

      {/* Right Sidebar */}
      <aside className={styles.rightSidebar}>
        <div className={styles.userCard}>
          <div className={styles.userAvatar}>
            {user?.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className={styles.userName}>{user?.username}</div>
            <div className={styles.userStatus}>{user?.status || "offline"}</div>
          </div>
        </div>
      </aside>

      {/* Modals */}
      <CreateGuildModal
        isOpen={showCreateGuildModal}
        onClose={() => setShowCreateGuildModal(false)}
        onSubmit={handleCreateGuild}
      />
      <CreateChannelModal
        isOpen={showCreateChannelModal}
        onClose={() => setShowCreateChannelModal(false)}
        onSubmit={handleCreateChannel}
      />
    </div>
  );
};

export default MainLayout;
