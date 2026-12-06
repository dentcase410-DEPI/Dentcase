export function formatDate(date) {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("ar-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatTime(time) {
  if (!time) return "";
  return new Date(`2000-01-01T${time}:00`).toLocaleTimeString("ar-EG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// ميعاد بداية الجلسة كـ Date (أو null لو مفيش تاريخ)
export function sessionStart(booking) {
  if (!booking?.date) return null;
  return new Date(`${booking.date}T${booking.time || "00:00"}`);
}

export function sessionPassed(booking) {
  const start = sessionStart(booking);
  return start ? start <= new Date() : false;
}