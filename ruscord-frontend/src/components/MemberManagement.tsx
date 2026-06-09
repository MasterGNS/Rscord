import React, { useEffect, useState } from "react";
import { useAuthStore } from "../stores/authStore";
import { useGuilds } from "../hooks/useGuilds";
import { guildsAPI } from "../services/api";
import styles from "./MemberManagement.module.css";

interface GuildMember {
  id: string;
  guildId: string;
  userId: string;
  role: "owner" | "admin" | "moderator" | "member";
  permissions: {
    manageGuild?: boolean;
    manageChannels?: boolean;
    kickMembers?: boolean;
    banMembers?: boolean;
    manageMessages?: boolean;
    manageRoles?: boolean;
  };
  customRoleId: string | null;
  joinedAt: string;
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

interface MemberManagementProps {
  guildId: string;
}

const MemberManagement: React.FC<MemberManagementProps> = ({ guildId }) => {
  const { user } = useAuthStore();
  const { guilds } = useGuilds();
  const [members, setMembers] = useState<GuildMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<
    "owner" | "admin" | "moderator" | "member"
  >("member");
  const [selectedPermissions, setSelectedPermissions] = useState<
    Record<string, boolean>
  >({});
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  const currentGuild = guilds.find((g) => g.id === guildId);
  const isOwner = currentGuild?.ownerId === user?.id;

  useEffect(() => {
    fetchMembers();
  }, [guildId]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await guildsAPI.getMembers(guildId);
      setMembers(response.data);
      setError(null);
    } catch (err) {
      console.error("Failed to load members:", err);
      setError("Ошибка при загрузке участников");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!isOwner) return;
    if (!window.confirm("Вы уверены, что хотите удалить этого участника?"))
      return;

    try {
      await guildsAPI.removeMember(guildId, memberId);
      setMembers(members.filter((m) => m.id !== memberId));
    } catch (err) {
      console.error("Failed to remove member:", err);
      setError("Ошибка при удалении участника");
    }
  };

  const handleUpdateRole = async (memberId: string) => {
    if (!isOwner) return;

    try {
      const response = await guildsAPI.updateMemberRole(guildId, memberId, {
        role: selectedRole,
        permissions: selectedRole === "member" ? {} : selectedPermissions,
      });

      setMembers(members.map((m) => (m.id === memberId ? response.data : m)));
      setEditingMemberId(null);
      setSelectedRole("member");
      setSelectedPermissions({});
    } catch (err) {
      console.error("Failed to update role:", err);
      setError("Ошибка при обновлении роли");
    }
  };

  const startEditingMember = (member: GuildMember) => {
    if (!isOwner) return;
    setEditingMemberId(member.id);
    setSelectedRole(member.role as any);
    setSelectedPermissions(member.permissions || {});
  };

  const getRoleColor = (role: string): string => {
    const roleColors: Record<string, string> = {
      owner: "#ff6b6b",
      admin: "#ffa94d",
      moderator: "#74c0fc",
      member: "#a0aec0",
    };
    return roleColors[role] || "#a0aec0";
  };

  const getRoleLabel = (role: string): string => {
    const roleLabels: Record<string, string> = {
      owner: "Владелец",
      admin: "Администратор",
      moderator: "Модератор",
      member: "Участник",
    };
    return roleLabels[role] || role;
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={styles.openButton}
        title="Управление участниками"
      >
        👥 Участники ({members.length})
      </button>
    );
  }

  return (
    <div className={styles.memberManagement}>
      <div className={styles.header}>
        <h3>Управление участниками ({members.length})</h3>
        <button onClick={() => setIsOpen(false)} className={styles.closeButton}>
          ✕
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {loading ? (
        <div className={styles.loading}>Загрузка...</div>
      ) : (
        <div className={styles.memberList}>
          {members.map((member) => (
            <div key={member.id} className={styles.memberItem}>
              <div className={styles.memberInfo}>
                <div className={styles.avatar}>
                  {member.user?.username.charAt(0).toUpperCase() || "?"}
                </div>
                <div className={styles.userDetails}>
                  <div className={styles.username}>
                    {member.user?.username || "Unknown"}
                    {member.userId === user?.id && (
                      <span className={styles.badge}>(Вы)</span>
                    )}
                  </div>
                  <div className={styles.email}>{member.user?.email}</div>
                </div>
              </div>

              <div className={styles.roleBadge}>
                <span
                  style={{
                    backgroundColor: getRoleColor(member.role),
                    color: "white",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  {getRoleLabel(member.role)}
                </span>
              </div>

              {editingMemberId === member.id && isOwner ? (
                <div className={styles.editPanel}>
                  <select
                    value={selectedRole}
                    onChange={(e) =>
                      setSelectedRole(
                        e.target.value as
                          | "owner"
                          | "admin"
                          | "moderator"
                          | "member",
                      )
                    }
                    className={styles.roleSelect}
                  >
                    <option value="member">Участник</option>
                    <option value="moderator">Модератор</option>
                    <option value="admin">Администратор</option>
                    {user?.id === member.userId && (
                      <option value="owner">Владелец</option>
                    )}
                  </select>

                  {selectedRole !== "member" && (
                    <div className={styles.permissionsPanel}>
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedPermissions.manageGuild || false}
                          onChange={(e) =>
                            setSelectedPermissions({
                              ...selectedPermissions,
                              manageGuild: e.target.checked,
                            })
                          }
                        />
                        Управление гильдией
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedPermissions.manageChannels || false}
                          onChange={(e) =>
                            setSelectedPermissions({
                              ...selectedPermissions,
                              manageChannels: e.target.checked,
                            })
                          }
                        />
                        Управление каналами
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedPermissions.kickMembers || false}
                          onChange={(e) =>
                            setSelectedPermissions({
                              ...selectedPermissions,
                              kickMembers: e.target.checked,
                            })
                          }
                        />
                        Исключение участников
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedPermissions.banMembers || false}
                          onChange={(e) =>
                            setSelectedPermissions({
                              ...selectedPermissions,
                              banMembers: e.target.checked,
                            })
                          }
                        />
                        Блокировка участников
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedPermissions.manageMessages || false}
                          onChange={(e) =>
                            setSelectedPermissions({
                              ...selectedPermissions,
                              manageMessages: e.target.checked,
                            })
                          }
                        />
                        Управление сообщениями
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedPermissions.manageRoles || false}
                          onChange={(e) =>
                            setSelectedPermissions({
                              ...selectedPermissions,
                              manageRoles: e.target.checked,
                            })
                          }
                        />
                        Управление ролями
                      </label>
                    </div>
                  )}

                  <div className={styles.editButtons}>
                    <button
                      onClick={() => handleUpdateRole(member.id)}
                      className={styles.saveButton}
                    >
                      Сохранить
                    </button>
                    <button
                      onClick={() => {
                        setEditingMemberId(null);
                        setSelectedPermissions({});
                      }}
                      className={styles.cancelButton}
                    >
                      Отмена
                    </button>
                  </div>
                </div>
              ) : isOwner &&
                member.userId !== user?.id &&
                member.role !== "owner" ? (
                <div className={styles.actions}>
                  <button
                    onClick={() => startEditingMember(member)}
                    className={styles.editButton}
                  >
                    ✏️ Изменить роль
                  </button>
                  <button
                    onClick={() => handleRemoveMember(member.id)}
                    className={styles.removeButton}
                  >
                    🗑️ Удалить
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MemberManagement;
