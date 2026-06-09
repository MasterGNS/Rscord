import { create } from "zustand";
import { VoiceStore, VoiceParticipant } from "../types";

export const useVoiceStore = create<VoiceStore>((set) => ({
  isInVoiceChannel: false,
  voiceParticipants: [],
  isAudioEnabled: true,
  isVideoEnabled: false,
  isSpeaking: false,

  setIsInVoiceChannel: (value) => set({ isInVoiceChannel: value }),
  setVoiceParticipants: (participants) =>
    set({ voiceParticipants: participants }),

  addVoiceParticipant: (participant) =>
    set((state) => ({
      voiceParticipants: [...state.voiceParticipants, participant],
    })),

  removeVoiceParticipant: (userId) =>
    set((state) => ({
      voiceParticipants: state.voiceParticipants.filter(
        (p) => p.userId !== userId,
      ),
    })),

  setIsAudioEnabled: (value) => set({ isAudioEnabled: value }),
  setIsVideoEnabled: (value) => set({ isVideoEnabled: value }),
  setIsSpeaking: (value) => set({ isSpeaking: value }),
}));
