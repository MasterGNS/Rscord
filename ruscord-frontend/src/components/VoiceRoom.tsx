import React from "react";
import { VoiceParticipant } from "../types";
import styles from "./VoiceRoom.module.css";

interface VoiceRoomProps {
  participants: VoiceParticipant[];
  isInVoiceChannel: boolean;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isSpeaking: boolean;
  onJoin?: () => void;
  onLeave?: () => void;
  onToggleAudio?: (enabled: boolean) => void;
  onToggleVideo?: (enabled: boolean) => void;
}

const VoiceRoom: React.FC<VoiceRoomProps> = ({
  participants,
  isInVoiceChannel,
  isAudioEnabled,
  isVideoEnabled,
  isSpeaking,
  onJoin,
  onLeave,
  onToggleAudio,
  onToggleVideo,
}) => {
  return (
    <div className={styles.voiceRoom}>
      {isInVoiceChannel ? (
        <div className={styles.activeVoiceRoom}>
          <div className={styles.participantsList}>
            <h3 className={styles.title}>Участники голосового канала</h3>
            <div className={styles.participants}>
              {participants.length > 0 ? (
                participants.map((participant) => {
                  const username =
                    participant.username ||
                    participant.user?.username ||
                    "Unknown";
                  const isSpeaking = participant.isSpeaking || false;
                  const hasAudio = participant.isAudioEnabled ?? true;
                  const hasVideo = participant.isVideoEnabled ?? false;

                  return (
                    <div
                      key={participant.userId || participant.id}
                      className={`${styles.participant} ${
                        isSpeaking ? styles.speaking : ""
                      }`}
                    >
                      <div className={styles.participantAvatarWrapper}>
                        <div className={styles.participantAvatar}>
                          {username.charAt(0).toUpperCase()}
                        </div>
                        {isSpeaking && (
                          <div className={styles.speakingIndicator}>
                            <span className={styles.speakingDot}></span>
                          </div>
                        )}
                      </div>
                      <div className={styles.participantInfo}>
                        <div className={styles.participantName}>
                          {username}
                          {isSpeaking && (
                            <span className={styles.speakingBadge}>🗣️</span>
                          )}
                        </div>
                        <div className={styles.participantStatus}>
                          {hasAudio ? "🎤" : "🔇"}
                          {hasVideo ? " 📹" : ""}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className={styles.empty}>Нет участников</p>
              )}
            </div>
          </div>

          <div className={styles.controls}>
            <button
              className={`${styles.controlBtn} ${
                isAudioEnabled ? styles.active : ""
              }`}
              onClick={() => onToggleAudio?.(!isAudioEnabled)}
              title={
                isAudioEnabled ? "Выключить микрофон" : "Включить микрофон"
              }
            >
              🎤
            </button>
            <button
              className={`${styles.controlBtn} ${
                isVideoEnabled ? styles.active : ""
              }`}
              onClick={() => onToggleVideo?.(!isVideoEnabled)}
              title={isVideoEnabled ? "Выключить камеру" : "Включить камеру"}
            >
              📹
            </button>
            <button
              className={styles.leaveBtn}
              onClick={onLeave}
              title="Покинуть голосовой канал"
            >
              📵
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.voicePrompt}>
          <div className={styles.promptContent}>
            <div className={styles.promptIcon}>🎧</div>
            <h3>Голосовой чат</h3>
            <p>Присоединитесь к голосовому каналу</p>
            <button className={styles.joinBtn} onClick={onJoin}>
              Присоединиться
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceRoom;
