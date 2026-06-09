import React from "react";
import styles from "./VoiceStatus.module.css";

interface VoiceParticipant {
  userId: string;
  username: string;
  isSpeaking: boolean;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
}

interface VoiceStatusProps {
  isConnected: boolean;
  channelName?: string;
  participants: VoiceParticipant[];
  onDisconnect: () => void;
}

export const VoiceStatus: React.FC<VoiceStatusProps> = ({
  isConnected,
  channelName,
  participants,
  onDisconnect,
}) => {
  if (!isConnected) return null;

  return (
    <div className={styles.voiceStatus}>
      <div className={styles.header}>
        <div className={styles.connectionInfo}>
          <div className={styles.indicator}>
            <span className={styles.pulse}></span>
          </div>
          <div className={styles.info}>
            <div className={styles.title}>
              🎙️ Подключены к голосовому каналу
            </div>
            {channelName && <div className={styles.channel}>{channelName}</div>}
          </div>
        </div>
        <button className={styles.disconnectBtn} onClick={onDisconnect}>
          ✕
        </button>
      </div>

      {participants.length > 0 && (
        <div className={styles.participants}>
          <div className={styles.participantsTitle}>
            Участники ({participants.length})
          </div>
          {participants.map((participant) => (
            <div
              key={participant.userId}
              className={`${styles.participant} ${
                participant.isSpeaking ? styles.speaking : ""
              }`}
            >
              <div className={styles.avatarWrapper}>
                <div className={styles.avatar}>
                  {participant.username.charAt(0).toUpperCase()}
                </div>
                {participant.isSpeaking && (
                  <div className={styles.speakingIndicator}>
                    <span className={styles.waveform}></span>
                  </div>
                )}
              </div>
              <div className={styles.participantInfo}>
                <div className={styles.participantName}>
                  {participant.username}
                  {participant.isSpeaking && (
                    <span className={styles.speakingBadge}>🗣️</span>
                  )}
                </div>
                <div className={styles.participantStatus}>
                  {participant.isAudioEnabled ? "🎙️" : "🔇"}{" "}
                  {participant.isVideoEnabled ? "📹" : ""}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
