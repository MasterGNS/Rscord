import { create } from "zustand";
import { ChannelStore, Channel, ChannelMember } from "../types";

export const useChannelStore = create<ChannelStore>((set) => ({
  channels: [],
  currentChannel: null,
  members: [],
  isLoading: false,
  error: null,

  setChannels: (channels) => set({ channels }),
  setCurrentChannel: (channel) => set({ currentChannel: channel }),
  setMembers: (members) => set({ members }),
}));
