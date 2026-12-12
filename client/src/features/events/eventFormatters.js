export function formatEventDateTime(startsAt) {
  const date = new Date(startsAt);
  if (Number.isNaN(date.getTime())) {
    return "Date TBD";
  }

  const datePart = date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
}

export function formatCurrency(amount) {
  return `$${Number(amount ?? 0).toFixed(2)}`;
}

export function hasEventStarted(startsAt) {
  const date = new Date(startsAt);
  return !Number.isNaN(date.getTime()) && date.getTime() <= Date.now();
}

export function isEventSoldOut(availableSeats) {
  return Number(availableSeats ?? 0) <= 0;
}

export function getEventAvailability(event) {
  const soldOut = isEventSoldOut(event?.availableSeats);
  const started = hasEventStarted(event?.startsAt);

  if (started) {
    return {
      canBook: false,
      soldOut,
      started: true,
      buttonLabel: "Event Started",
      badgeVariant: "neutral",
      badgeText: "Event Started",
    };
  }

  if (soldOut) {
    return {
      canBook: false,
      soldOut: true,
      started: false,
      buttonLabel: "Sold Out",
      badgeVariant: "error",
      badgeText: "0 seats left",
    };
  }

  const seats = Number(event.availableSeats);
  return {
    canBook: true,
    soldOut: false,
    started: false,
    buttonLabel: "Book Tickets",
    badgeVariant: seats <= 10 ? "warning" : "success",
    badgeText: `${seats} ${seats === 1 ? "seat" : "seats"} left`,
  };
}

export function getCategoryVisual(category = "") {
  const normalized = category.trim().toLowerCase();
  if (normalized.includes("concert")) {
    return {
      label: "Concert",
      bgClass: "bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700",
    };
  }
  if (normalized.includes("conference")) {
    return {
      label: "Conference",
      bgClass: "bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800",
    };
  }
  if (normalized.includes("sport")) {
    return {
      label: "Sports",
      bgClass: "bg-gradient-to-br from-emerald-950 via-teal-800 to-slate-900",
    };
  }
  if (normalized.includes("theatre") || normalized.includes("theater")) {
    return {
      label: "Theatre",
      bgClass: "bg-gradient-to-br from-amber-950 via-orange-900 to-stone-900",
    };
  }
  return {
    label: category || "Event",
    bgClass: "bg-gradient-to-br from-indigo-900 via-slate-800 to-indigo-950",
  };
}
