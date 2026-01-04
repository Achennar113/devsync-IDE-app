import crypto from 'crypto';

/* ================================
   ID / RANDOM
================================ */

export const generateSessionId = (length = 10): string =>
  crypto.randomBytes(length).toString('hex').slice(0, length);

export const generateRandomColor = (): string => {
  const colors = [
    '#ef4444', '#f59e0b', '#10b981', '#3b82f6',
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const generateColorFromString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${hash % 360}, 70%, 50%)`;
};

/* ================================
   STRING / VALIDATION
================================ */

export const sanitizeInput = (input: string): string =>
  input.trim().replace(/[<>"]/g, '');

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/* ================================
   DATE / TIME
================================ */

export const formatTimestamp = (date: Date): string =>
  date.toISOString();

export const diffInMs = (start: Date, end: Date): number =>
  end.getTime() - start.getTime();

export const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

/* ================================
   ARRAY
================================ */

export const chunk = <T>(array: T[], size: number): T[][] => {
  if (size <= 0) throw new Error('Chunk size must be greater than 0');

  const result: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
};

/* ================================
   FUNCTION CONTROL
================================ */

export const debounce = <T extends (...args: any[]) => void>(
  fn: T,
  wait: number
) => {
  let timeout: NodeJS.Timeout;

  const debounced = (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };

  debounced.cancel = () => clearTimeout(timeout);
  return debounced;
};

export const throttle = <T extends (...args: any[]) => void>(
  fn: T,
  limit: number
) => {
  let inThrottle = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
};
