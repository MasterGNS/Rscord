import { useCallback, useState } from "react";
import { useAuthStore } from "../stores/authStore";
import { usersAPI } from "../services/api";
import { User } from "../types";

export const useProfile = () => {
  const { user, setUser } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const updateProfile = useCallback(
    async (data: Partial<User>) => {
      setLoading(true);
      setError(null);
      try {
        const response = await usersAPI.updateProfile(data);
        setUser(response.data);
        return response.data;
      } catch (error: any) {
        const message =
          error.response?.data?.message || "Failed to update profile";
        setError(message);
        console.error("Failed to update profile:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [setUser],
  );

  const changePassword = useCallback(
    async (
      oldPassword: string,
      newPassword: string,
      confirmPassword: string,
    ) => {
      setLoading(true);
      setError(null);
      try {
        const response = await usersAPI.changePassword(
          oldPassword,
          newPassword,
          confirmPassword,
        );
        setError(null);
        return response.data;
      } catch (error: any) {
        const message =
          error.response?.data?.message || "Failed to change password";
        setError(message);
        console.error("Failed to change password:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const changeUsername = useCallback(
    async (newUsername: string) => {
      setLoading(true);
      setError(null);
      try {
        const response = await usersAPI.changeUsername(newUsername);
        // Update the user data with the new username
        if (user) {
          setUser({ ...user, username: newUsername });
        }
        setError(null);
        return response.data;
      } catch (error: any) {
        const message =
          error.response?.data?.message || "Failed to change username";
        setError(message);
        console.error("Failed to change username:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user, setUser],
  );

  const deleteAccount = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await usersAPI.deleteAccount();
      setUser(null);
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Failed to delete account";
      setError(message);
      console.error("Failed to delete account:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  return {
    user,
    updateProfile,
    changePassword,
    changeUsername,
    deleteAccount,
    error,
    loading,
  };
};
