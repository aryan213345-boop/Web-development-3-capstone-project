export const dashboardPath = {
  user: "/bookings",
  theatreAdmin: "/theatre",
  superAdmin: "/admin"
};

export const dashboardLabel = {
  user: "My Bookings",
  theatreAdmin: "Theatre Dashboard",
  superAdmin: "Admin Dashboard"
};

export const homePath = (role) => (role === "user" ? "/" : dashboardPath[role]);
