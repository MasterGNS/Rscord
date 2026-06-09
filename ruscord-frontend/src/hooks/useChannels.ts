import { useEffect, useCallback } from "react";
import { useChannelStore } from "../stores/channelStore";
import { channelsAPI } from "../services/api";
import { Channel } from "../types";

export const useChannels = (guildId: string) => {
  const { channels, setChannels, members, setMembers } = useChannelStore();

  const loadChannels = useCallback(async () => {
    if (!guildId) return;
    try {
      const response = await channelsAPI.getChannels(guildId);
      setChannels(response.data);
    } catch (error) {
      console.error("Failed to load channels:", error);
    }
  }, [guildId, setChannels]);

  const loadChannelMembers = useCallback(
    async (channelId: string) => {
      if (!guildId) return;
      try {
        const response = await channelsAPI.getMembers(guildId, channelId);
        setMembers(response.data);
      } catch (error) {
        console.error("Failed to load channel members:", error);
      }
    },
    [guildId, setMembers],
  );

  const createChannel = useCallback(
    async (name: string, type: string, description?: string) => {
      if (!guildId) throw new Error("Guild ID is required");
      try {
        const response = await channelsAPI.createChannel(guildId, {
          name,
          type,
          description,
        });
        setChannels([...channels, response.data]);
        return response.data;
      } catch (error) {
        console.error("Failed to create channel:", error);
        throw error;
      }
    },
    [guildId, channels, setChannels],
  );

  const updateChannel = useCallback(
    async (channelId: string, data: Partial<Channel>) => {
      if (!guildId) throw new Error("Guild ID is required");
      try {
        const response = await channelsAPI.updateChannel(
          guildId,
          channelId,
          data,
        );
        setChannels(
          channels.map((c) => (c.id === channelId ? response.data : c)),
        );
        return response.data;
      } catch (error) {
        console.error("Failed to update channel:", error);
        throw error;
      }
    },
    [guildId, channels, setChannels],
  );

  const deleteChannel = useCallback(
    async (channelId: string) => {
      if (!guildId) throw new Error("Guild ID is required");
      try {
        await channelsAPI.deleteChannel(guildId, channelId);
        setChannels(channels.filter((c) => c.id !== channelId));
      } catch (error) {
        console.error("Failed to delete channel:", error);
        throw error;
      }
    },
    [guildId, channels, setChannels],
  );

  useEffect(() => {
    loadChannels();
  }, [loadChannels]);

  return {
    channels,
    members,
    loadChannels,
    loadChannelMembers,
    createChannel,
    updateChannel,
    deleteChannel,
  };
};
