import i18next from "i18next";

export function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString(i18next.language, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString(i18next.language, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString(i18next.language, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
