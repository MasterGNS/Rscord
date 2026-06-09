import { useEffect, useCallback, useRef } from "react";
import { useVoiceStore } from "../stores/voiceStore";
import { voiceSocketService } from "../services/socket";
import { voiceAPI } from "../services/api";
import type { VoiceParticipant } from "../types";

export const useVoice = (channelId: string) => {
  const {
    isInVoiceChannel,
    voiceParticipants,
    isAudioEnabled,
    isVideoEnabled,
    setIsInVoiceChannel,
    setVoiceParticipants,
    addVoiceParticipant,
    removeVoiceParticipant,
    setIsAudioEnabled,
    setIsVideoEnabled,
  } = useVoiceStore();

  const localStreamRef = useRef<MediaStream | null>(null);
  const voiceRoomIdRef = useRef<string | null>(null);

  const joinVoiceRoom = useCallback(async () => {
    try {
      // First, create or get the voice room for this channel
      const roomResponse = await voiceAPI.createOrGetRoom(channelId);
      const voiceRoom = roomResponse.data;
      voiceRoomIdRef.current = voiceRoom.id;

      // Try to get user media, but don't fail if permission denied
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: isAudioEnabled,
          video: isVideoEnabled,
        });
        localStreamRef.current = stream;
      } catch (mediaError) {
        console.warn("Failed to get media access:", mediaError);
        // Continue without media stream
      }

      // Join voice room via API
      await voiceAPI.joinVoiceRoom(voiceRoom.id);

      // Emit join via socket
      voiceSocketService.joinVoiceRoom(voiceRoom.id);
      setIsInVoiceChannel(true);

      // Load existing participants
      const response = await voiceAPI.getVoiceParticipants(voiceRoom.id);
      setVoiceParticipants(response.data);
    } catch (error) {
      console.error("Failed to join voice room:", error);
      // Even if there's an error, we might have successfully joined the channel
      // The error might just be about media access
    }
  }, [
    channelId,
    isAudioEnabled,
    isVideoEnabled,
    setIsInVoiceChannel,
    setVoiceParticipants,
  ]);

  const leaveVoiceRoom = useCallback(async () => {
    try {
      // Stop all tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
        localStreamRef.current = null;
      }

      // Leave via API
      if (voiceRoomIdRef.current) {
        await voiceAPI.leaveVoiceRoom(voiceRoomIdRef.current);

        // Emit leave via socket
        voiceSocketService.leaveVoiceRoom(voiceRoomIdRef.current);
      }

      setIsInVoiceChannel(false);
      setVoiceParticipants([]);
      voiceRoomIdRef.current = null;
    } catch (error) {
      console.error("Failed to leave voice room:", error);
    }
  }, [setIsInVoiceChannel, setVoiceParticipants]);

  const toggleAudio = useCallback(
    (enabled: boolean) => {
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((track) => {
          track.enabled = enabled;
        });
      }
      setIsAudioEnabled(enabled);
    },
    [setIsAudioEnabled],
  );

  const toggleVideo = useCallback(
    (enabled: boolean) => {
      if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach((track) => {
          track.enabled = enabled;
        });
      }
      setIsVideoEnabled(enabled);
    },
    [setIsVideoEnabled],
  );

  useEffect(() => {
    voiceSocketService.onParticipantJoined((participant: VoiceParticipant) => {
      addVoiceParticipant(participant);
    });

    voiceSocketService.onParticipantLeft((data) => {
      removeVoiceParticipant(data.userId);
    });

    // Listen for speaking status updates
    voiceSocketService.onSpeakingStatusChange((data) => {
      // Update participant speaking status
      const updatedParticipants = voiceParticipants.map((p) =>
        p.userId === data.userId ? { ...p, isSpeaking: data.isSpeaking } : p,
      );
      setVoiceParticipants(updatedParticipants);
    });

    return () => {
      // Cleanup listeners
    };
  }, [
    addVoiceParticipant,
    removeVoiceParticipant,
    voiceParticipants,
    setVoiceParticipants,
  ]);

  return {
    isInVoiceChannel,
    voiceParticipants,
    isAudioEnabled,
    isVideoEnabled,
    localStream: localStreamRef.current,
    joinVoiceRoom,
    leaveVoiceRoom,
    toggleAudio,
    toggleVideo,
  };
};
