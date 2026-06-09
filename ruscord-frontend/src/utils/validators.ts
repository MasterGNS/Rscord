/**
 * Валидация email
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Валидация пароля
 * Требования:
 * - минимум 8 символов
 * - хотя бы одна заглавная буква
 * - хотя бы одна цифра
 * - хотя бы один специальный символ
 */
export const validatePassword = (
  password: string,
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Пароль должен содержать минимум 8 символов");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Пароль должен содержать заглавную букву");
  }
  if (!/\d/.test(password)) {
    errors.push("Пароль должен содержать цифру");
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push("Пароль должен содержать специальный символ");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Валидация имени пользователя
 * Требования:
 * - 3-32 символа
 * - только буквы, цифры, подчёркивание
 */
export const validateUsername = (
  username: string,
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (username.length < 3 || username.length > 32) {
    errors.push("Имя пользователя должно быть от 3 до 32 символов");
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.push(
      "Имя пользователя может содержать только буквы, цифры и подчёркивание",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Валидация названия гильдии
 */
export const validateGuildName = (
  name: string,
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (name.length < 2 || name.length > 100) {
    errors.push("Название гильдии должно быть от 2 до 100 символов");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Валидация названия канала
 */
export const validateChannelName = (
  name: string,
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (name.length < 2 || name.length > 100) {
    errors.push("Название канала должно быть от 2 до 100 символов");
  }
  if (!/^[a-z0-9\-_]+$/.test(name.toLowerCase())) {
    errors.push(
      "Название канала может содержать только буквы, цифры, дефис и подчёркивание",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
