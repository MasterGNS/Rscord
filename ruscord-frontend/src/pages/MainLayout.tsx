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
import { guildsAPI, channelsAPI, dmAPI } from "../services/api";
import { formatMessageTime } from "../utils/format";
import Message from "../components/Message";
import VoiceRoom from "../components/VoiceRoom";
import SearchModal from "../components/SearchModal";
import DMList from "../components/DMList";
import MemberManagement from "../components/MemberManagement";
import {
  CreateGuildModal,
  CreateChannelModal,
  InviteMembersModal,
} from "../components/Modal";
import { ChannelManager, VoiceStatus, GuildSelector } from "../components";
import styles from "./MainLayout.module.css";

const MainLayout: React.FC = () => {
  const { guildId, channelId } = useParams();
  const navigate = useNavigate();
  const { user, accessToken, setUser, setIsAuthenticated, setAccessToken } =
    useAuthStore();
  const { guilds, setGuilds, setCurrentGuild } = useGuildStore();
  const { channels, setChannels, currentChannel, setCurrentChannel } =
    useChannelStore();

  const activeGuildId = guildId || guilds[0]?.id || "";
  const activeChannelId = channelId || channels[0]?.id || "";

  const [messageText, setMessageText] = useState("");
  const [showCreateGuildModal, setShowCreateGuildModal] = useState(false);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [showChannelSearch, setShowChannelSearch] = useState(false);
  const [dms, setDms] = useState<any[]>([]);
  const [isLoadingDMs, setIsLoadingDMs] = useState(false);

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
  const { createGuild, deleteGuild, leaveGuild, sendInvitation } = useGuilds();
  const { createChannel } = useChannels(activeGuildId);
  const { addReaction, removeReaction } = useReactions(
    activeGuildId,
    activeChannelId,
  );

  // Load guilds on mount
  useEffect(() => {
    const loadGuilds = async () => {
      try {
        console.log("[MainLayout] Loading guilds on mount...");
        const response = await guildsAPI.getGuilds();
        console.log(
          "[MainLayout] Guilds loaded:",
          response.data.map((g) => ({
            id: g.id,
            name: g.name,
            isPublic: g.isPublic,
          })),
        );
        setGuilds(response.data);
        if (!guildId && response.data.length > 0) {
          navigate(`/guilds/${response.data[0].id}`);
        }
      } catch (err) {
        console.error("[MainLayout] Error loading guilds:", err);
      }
    };

    loadGuilds();
  }, []);

  // Reload guilds when switching guilds (for sync purposes)
  useEffect(() => {
    if (!guildId) return;
    const reloadGuilds = async () => {
      try {
        const response = await guildsAPI.getGuilds();
        setGuilds(response.data);
      } catch (err) {
        console.error("Failed to reload guilds:", err);
      }
    };

    // Debounce to avoid excessive reloads
    const timer = setTimeout(reloadGuilds, 500);
    return () => clearTimeout(timer);
  }, [guildId, setGuilds]);

  // Load DMs on mount
  useEffect(() => {
    const loadDMs = async () => {
      try {
        setIsLoadingDMs(true);
        const response = await dmAPI.getDMs();
        setDms(response.data.dms || []);
      } catch (err) {
        console.error("Failed to load DMs:", err);
      } finally {
        setIsLoadingDMs(false);
      }
    };

    loadDMs();
  }, []);

  // Load channels when guild changes
  useEffect(() => {
    if (!activeGuildId) return;

    const loadChannels = async () => {
      setIsLoadingChannels(true);
      try {
        const response = await channelsAPI.getChannels(activeGuildId);
        setChannels(response.data);
        if (!channelId && response.data.length > 0) {
          navigate(`/guilds/${activeGuildId}/${response.data[0].id}`);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingChannels(false);
      }
    };

    loadChannels();
  }, [activeGuildId, channelId, navigate, setChannels]);

  useEffect(() => {
    setCurrentGuild(guilds.find((guild) => guild.id === activeGuildId) || null);
  }, [activeGuildId, guilds, setCurrentGuild]);

  useEffect(() => {
    setCurrentChannel(
      channels.find((channel) => channel.id === activeChannelId) || null,
    );
  }, [activeChannelId, channels, setCurrentChannel]);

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

  // Channel management handlers
  const handleCreateChannel = async (
    name: string,
    type: string,
    description?: string,
  ) => {
    if (!activeGuildId) return;
    try {
      const newChannel = await channelsAPI.createChannel(activeGuildId, {
        name,
        type,
        description,
      });
      setChannels([...channels, newChannel.data]);
    } catch (err) {
      console.error("Failed to create channel:", err);
      throw err;
    }
  };

  const handleUpdateChannel = async (
    channelId: string,
    name: string,
    description?: string,
  ) => {
    if (!activeGuildId) return;
    try {
      const updated = await channelsAPI.updateChannel(
        activeGuildId,
        channelId,
        {
          name,
          description,
        },
      );
      setChannels(
        channels.map((ch) => (ch.id === channelId ? updated.data : ch)),
      );
    } catch (err) {
      console.error("Failed to update channel:", err);
      throw err;
    }
  };

  const handleDeleteChannel = async (channelId: string) => {
    if (!activeGuildId) return;
    try {
      await channelsAPI.deleteChannel(activeGuildId, channelId);
      setChannels(channels.filter((ch) => ch.id !== channelId));
      if (activeChannelId === channelId) {
        const remaining = channels.filter((ch) => ch.id !== channelId);
        if (remaining.length > 0) {
          navigate(`/guilds/${activeGuildId}/${remaining[0].id}`);
        } else {
          navigate(`/guilds/${activeGuildId}`);
        }
      }
    } catch (err) {
      console.error("Failed to delete channel:", err);
      throw err;
    }
  };

  const handleSelectGuild = (guildId: string) => {
    const firstChannel = channels.find((ch) => ch.guildId === guildId);
    if (firstChannel) {
      navigate(`/guilds/${guildId}/${firstChannel.id}`);
    } else {
      navigate(`/guilds/${guildId}`);
    }
  };

  const handleSelectChannel = (channelId: string) => {
    navigate(`/guilds/${activeGuildId}/${channelId}`);
  };

  const handleSelectUser = async (user: any) => {
    try {
      const dmResponse = await dmAPI.createDM(user.id);
      const dmChannel = dmResponse.data.dm;
      // Check if DM already exists in list, if not add it
      const existingDM = dms.find((dm) => dm.id === dmChannel.id);
      if (!existingDM) {
        setDms([...dms, dmChannel]);
      }
      console.log("Created or opened DM with:", user.username);
    } catch (err) {
      console.error("Failed to create DM:", err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setAccessToken(null);
    navigate("/login");
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeGuildId || !activeChannelId) return;
    await sendMessage(messageText);
    setMessageText("");
  };

  const currentGuild = guilds.find((g) => g.id === activeGuildId);
  const currentVoiceChannel = channels.find(
    (ch) => ch.id === activeChannelId && ch.type === "voice",
  );

  // Transform voice participants for display
  const voiceParticipantsForDisplay = voiceParticipants.map((participant) => ({
    ...participant,
    userId: participant.userId,
    username: participant.username || participant.user?.username,
    isSpeaking: participant.isSpeaking || false,
    isAudioEnabled: participant.isAudioEnabled ?? true,
    isVideoEnabled: participant.isVideoEnabled ?? false,
  }));

  return (
    <div className={styles.appShell}>
      <aside className={styles.guildSidebar}>
        <GuildSelector
          guilds={guilds}
          selectedGuildId={activeGuildId}
          onSelectGuild={handleSelectGuild}
          onCreateGuild={() => setShowCreateGuildModal(true)}
          onSearchGuild={async (query) => {
            // TODO: Implement guild search
            console.log("Searching for guild:", query);
          }}
          onNavigateToDMs={() => navigate("/dms")}
        />
      </aside>

      <aside className={styles.channelSidebar}>
        {currentGuild && (
          <>
            <div className={styles.guildHeader}>
              <h2 className={styles.guildName}>{currentGuild.name}</h2>
              <button
                className={styles.searchBtn}
                onClick={() => setShowChannelSearch(true)}
                title="Поиск каналов"
              >
                🔍
              </button>
              {currentGuild.isPublic === false && (
                <button
                  className={styles.inviteBtn}
                  onClick={() => setShowInviteModal(true)}
                  title="Отправить приглашение"
                >
                  📧
                </button>
              )}
              <button
                className={styles.logoutBtn}
                onClick={handleLogout}
                title="Выход"
              >
                🚪
              </button>
            </div>
            <ChannelManager
              channels={channels}
              activeChannelId={activeChannelId}
              onSelectChannel={handleSelectChannel}
              onCreateChannel={handleCreateChannel}
              onDeleteChannel={handleDeleteChannel}
              onEditChannel={handleUpdateChannel}
            />
          </>
        )}
      </aside>

      <main className={styles.mainPanel}>
        {!isLoadingChannels ? (
          <>
            {activeChannelId && currentChannel ? (
              <>
                <header className={styles.channelHeader}>
                  <div>
                    <div className={styles.channelName}>
                      {currentChannel.type === "voice" ? "🎙️" : "#"}{" "}
                      {currentChannel.name}
                    </div>
                    <div className={styles.channelMeta}>
                      {currentChannel.description ||
                        `Канал ${currentChannel.type === "voice" ? "голосового" : "текстового"} чата`}
                    </div>
                  </div>
                </header>

                {currentChannel.type === "text" ? (
                  <>
                    <section className={styles.messageArea}>
                      {messages.length > 0 ? (
                        messages.map((message) => (
                          <div key={message.id} className={styles.messageCard}>
                            <div className={styles.messageAvatar}>
                              {message.author?.username
                                ?.charAt(0)
                                .toUpperCase() || "?"}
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
                              <p className={styles.messageText}>
                                {message.content}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className={styles.emptyState}>
                          <p>Нет сообщений</p>
                          <p className={styles.emptyHint}>
                            Начните разговор отправив первое сообщение
                          </p>
                        </div>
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
                  <div className={styles.voiceChannelContent}>
                    <div className={styles.voiceDescription}>
                      <div className={styles.voiceIcon}>🎙️</div>
                      <h3>{currentChannel.name}</h3>
                      {currentChannel.description && (
                        <p>{currentChannel.description}</p>
                      )}
                    </div>
                    <button
                      className={`${styles.voiceJoinBtn} ${
                        isInVoiceChannel ? styles.active : ""
                      }`}
                      onClick={
                        isInVoiceChannel ? leaveVoiceRoom : joinVoiceRoom
                      }
                    >
                      {isInVoiceChannel ? (
                        <>
                          <span className={styles.pulseIcon}>●</span>
                          Покинуть канал
                        </>
                      ) : (
                        <>
                          <span>📞</span>
                          Присоединиться к каналу
                        </>
                      )}
                    </button>
                    {isInVoiceChannel && voiceParticipants.length > 0 && (
                      <div className={styles.voiceParticipants}>
                        <h4>Участники</h4>
                        <div className={styles.participantsList}>
                          {voiceParticipantsForDisplay.map((p) => (
                            <div
                              key={p.userId}
                              className={`${styles.voiceParticipant} ${
                                p.isSpeaking ? styles.speaking : ""
                              }`}
                            >
                              <span className={styles.participantAvatar}>
                                {p.username?.charAt(0).toUpperCase() || "?"}
                              </span>
                              <span className={styles.participantName}>
                                {p.username || "Unknown User"}
                                {p.isSpeaking && (
                                  <span className={styles.speakingBadge}>
                                    🗣️
                                  </span>
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className={styles.emptyChannelState}>
                <p>Выберите канал для начала</p>
              </div>
            )}
          </>
        ) : (
          <div className={styles.loadingState}>
            <span className={styles.spinner}></span>
            Загрузка каналов...
          </div>
        )}
      </main>

      <aside className={styles.rightSidebar}>
        {activeGuildId && currentGuild && (
          <MemberManagement guildId={activeGuildId} />
        )}
        <DMList
          dms={dms}
          loading={isLoadingDMs}
          onSelectDM={(dmId, userId) => {
            // Navigate to DM or handle selection
            console.log("Navigating to DM:", dmId);
          }}
        />
        <button
          className={styles.searchUsersBtn}
          onClick={() => setShowUserSearch(true)}
          title="Поиск пользователей"
        >
          🔍 Найти пользователей
        </button>
        <div className={styles.userCard}>
          <div className={styles.userAvatar}>
            {user?.username?.charAt(0).toUpperCase() || "?"}
          </div>
          <div>
            <div className={styles.userName}>{user?.username}</div>
            <div className={styles.userEmail}>{user?.email}</div>
            <div className={styles.userStatus}>🟢 Онлайн</div>
          </div>
          <Link
            to="/settings"
            className={styles.settingsLink}
            title="Личный кабинет"
          >
            ⚙️
          </Link>
        </div>
      </aside>

      {isInVoiceChannel && (
        <VoiceStatus
          isConnected={isInVoiceChannel}
          channelName={currentVoiceChannel?.name}
          participants={voiceParticipantsForDisplay}
          onDisconnect={leaveVoiceRoom}
        />
      )}

      {showCreateGuildModal && (
        <CreateGuildModal
          isOpen={showCreateGuildModal}
          onClose={() => setShowCreateGuildModal(false)}
          onSubmit={async (name, description, isPrivate) => {
            try {
              const guild = await createGuild(name, description, isPrivate);
              setShowCreateGuildModal(false);
              navigate(`/guilds/${guild.id}`);
            } catch (err) {
              console.error("Failed to create guild:", err);
            }
          }}
        />
      )}

      {showInviteModal && (
        <InviteMembersModal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          guildId={activeGuildId}
          guildName={currentGuild?.name || "Guild"}
          onSendInvitation={async (userId) => {
            try {
              await sendInvitation(activeGuildId, userId);
            } catch (err) {
              console.error("Failed to send invitation:", err);
              throw err;
            }
          }}
        />
      )}

      <SearchModal
        isOpen={showUserSearch}
        onClose={() => setShowUserSearch(false)}
        type="users"
        onSelect={(user) => {
          handleSelectUser(user);
          setShowUserSearch(false);
        }}
      />

      <SearchModal
        isOpen={showChannelSearch}
        onClose={() => setShowChannelSearch(false)}
        type="channels"
        guildId={activeGuildId}
        onSelect={(channel) => {
          navigate(`/guilds/${activeGuildId}/${channel.id}`);
        }}
      />
    </div>
  );
};

export default MainLayout;
