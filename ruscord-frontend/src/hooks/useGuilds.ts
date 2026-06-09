import { useEffect, useCallback } from "react";
import { useGuildStore } from "../stores/guildStore";
import { useAuthStore } from "../stores/authStore";
import { guildsAPI } from "../services/api";
import { Guild, GuildMember, GuildRole } from "../types";

export const useGuilds = () => {
  const { guilds, setGuilds, members, setMembers, roles, setRoles } =
    useGuildStore();
  const { user } = useAuthStore();

  const loadGuilds = useCallback(async () => {
    try {
      const response = await guildsAPI.getGuilds();
      setGuilds(response.data);
    } catch (error) {
      console.error("Failed to load guilds:", error);
    }
  }, [setGuilds]);

  const loadGuildMembers = useCallback(
    async (guildId: string) => {
      try {
        const response = await guildsAPI.getMembers(guildId);
        setMembers(response.data);
      } catch (error) {
        console.error("Failed to load guild members:", error);
      }
    },
    [setMembers],
  );

  const loadGuildRoles = useCallback(
    async (guildId: string) => {
      try {
        const response = await guildsAPI.getRoles(guildId);
        setRoles(response.data);
      } catch (error) {
        console.error("Failed to load guild roles:", error);
      }
    },
    [setRoles],
  );

  const createGuild = useCallback(
    async (name: string, description?: string, isPrivate?: boolean) => {
      try {
        const response = await guildsAPI.createGuild({
          name,
          description,
          isPrivate,
        });
        setGuilds([...guilds, response.data]);
        return response.data;
      } catch (error) {
        console.error("Failed to create guild:", error);
        throw error;
      }
    },
    [guilds, setGuilds],
  );

  const updateGuild = useCallback(
    async (guildId: string, data: Partial<Guild>) => {
      try {
        const response = await guildsAPI.updateGuild(guildId, data);
        setGuilds(guilds.map((g) => (g.id === guildId ? response.data : g)));
        return response.data;
      } catch (error) {
        console.error("Failed to update guild:", error);
        throw error;
      }
    },
    [guilds, setGuilds],
  );

  const deleteGuild = useCallback(
    async (guildId: string) => {
      try {
        await guildsAPI.deleteGuild(guildId);
        setGuilds(guilds.filter((g) => g.id !== guildId));
      } catch (error) {
        console.error("Failed to delete guild:", error);
        throw error;
      }
    },
    [guilds, setGuilds],
  );

  const leaveGuild = useCallback(
    async (guildId: string) => {
      try {
        await guildsAPI.leaveGuild(guildId);
        setGuilds(guilds.filter((g) => g.id !== guildId));
      } catch (error) {
        console.error("Failed to leave guild:", error);
        throw error;
      }
    },
    [guilds, setGuilds],
  );

  const sendInvitation = useCallback(
    async (guildId: string, userId: string) => {
      try {
        const response = await guildsAPI.sendInvitation(guildId, userId);
        return response.data;
      } catch (error) {
        console.error("Failed to send invitation:", error);
        throw error;
      }
    },
    [],
  );

  const acceptInvitation = useCallback(
    async (code: string) => {
      try {
        const response = await guildsAPI.acceptInvitation(code);
        // Reload guilds after accepting invitation
        await loadGuilds();
        return response.data;
      } catch (error) {
        console.error("Failed to accept invitation:", error);
        throw error;
      }
    },
    [loadGuilds],
  );

  useEffect(() => {
    loadGuilds();
  }, [loadGuilds]);

  return {
    guilds,
    members,
    roles,
    loadGuilds,
    loadGuildMembers,
    loadGuildRoles,
    createGuild,
    updateGuild,
    deleteGuild,
    leaveGuild,
    sendInvitation,
    acceptInvitation,
  };
};
