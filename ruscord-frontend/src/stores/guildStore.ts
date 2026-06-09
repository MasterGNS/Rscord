import { create } from "zustand";
import { GuildStore, Guild, GuildMember, GuildRole } from "../types";

export const useGuildStore = create<GuildStore>((set) => ({
  guilds: [],
  currentGuild: null,
  members: [],
  roles: [],
  isLoading: false,
  error: null,

  setGuilds: (guilds) => set({ guilds }),
  setCurrentGuild: (guild) => set({ currentGuild: guild }),
  setMembers: (members) => set({ members }),
  setRoles: (roles) => set({ roles }),

  addGuild: (guild) =>
    set((state) => ({
      guilds: [...state.guilds, guild],
    })),

  removeGuild: (guildId) =>
    set((state) => ({
      guilds: state.guilds.filter((g) => g.id !== guildId),
      currentGuild:
        state.currentGuild?.id === guildId ? null : state.currentGuild,
    })),
}));
