import { useState } from "react";
import {
  AlertTriangle,
  ClipboardList,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Map as MapIcon,
  Users,
} from "lucide-react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import { useAuth } from "./auth/useAuth";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import AdminUsers from "./pages/AdminUsers";
import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import Login from "./pages/Login";
import MapPage from "./pages/Map";
import MissingPersons from "./pages/MissingPersons";
import Register from "./pages/Register";
import RescueRequests from "./pages/RescueRequests";
import Shelters from "./pages/Shelters";

const navigation = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Live Map", path: "/map", icon: MapIcon },
  { name: "Incidents", path: "/incidents", icon: AlertTriangle },
  { name: "Missing Persons", path: "/missing-persons", icon: Users },
  {
    name: "Rescue Requests",
    path: "/rescue-requests",
    icon: HeartHandshake,
  },
  { name: "Shelters", path: "/shelters", icon: Home },
  {
    name: "Rescuer Management",
    path: "/admin/users",
    icon: ClipboardList,
    roles: ["ADMIN"],
  },
];

function getActiveTitle(pathname) {
  return (
    navigation.find((item) => pathname.startsWith(item.path))?.name ??
    "Dashboard"
  );
}

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const { user, logout } = useAuth();
  const visibleNavigation = navigation.filter(
    (item) => !item.roles || item.roles.includes(user.role),
  );
  const active = getActiveTitle(location.pathname);

  return (
    <div className="min-h-screen bg-[#080b12] text-white">
      <Sidebar
        active={active}
        navigation={visibleNavigation}
        sidebarOpen={sidebarOpen}
      />

      <main
        className={`min-h-screen transition-all duration-300 ${
          sidebarOpen ? "ml-64" : "ml-20"
        }`}
      >
        <Navbar
          active={active}
          user={user}
          onLogout={logout}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />

        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/missing-persons" element={<MissingPersons />} />
          <Route path="/rescue-requests" element={<RescueRequests />} />
          <Route path="/shelters" element={<Shelters />} />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
