import { createBrowserRouter, Navigate } from "react-router";
import AdminLayout from "../components/layout/AdminLayout.jsx";
import AppLayout from "../components/layout/AppLayout.jsx";
import AdminRoute from "../components/shared/AdminRoute.jsx";
import GuestRoute from "../components/shared/GuestRoute.jsx";
import ProtectedRoute from "../components/shared/ProtectedRoute.jsx";
import Dashboard from "../pages/admin/Dashboard.jsx";
import ManageEvents from "../pages/admin/ManageEvents.jsx";
import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";
import MyBookings from "../pages/bookings/MyBookings.jsx";
import EventDetails from "../pages/events/EventDetails.jsx";
import Events from "../pages/events/Events.jsx";

export const routes = [
  {
    path: "/",
    element: <Navigate to="/events" replace />,
  },
  {
    element: <GuestRoute />,
    children: [
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/events",
            element: <Events />,
          },
          {
            path: "/events/:id",
            element: <EventDetails />,
          },
          {
            path: "/bookings",
            element: <MyBookings />,
          },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                path: "/admin",
                element: <Dashboard />,
              },
              {
                path: "/admin/events",
                element: <ManageEvents />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/events" replace />,
  },
];

export const router = createBrowserRouter(routes);
