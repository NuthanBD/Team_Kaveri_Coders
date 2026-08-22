import { useState } from "react";
import {
  AlertTriangle,
  ClipboardList,
  DollarSign,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Map as MapIcon,
  Users,
  Wifi,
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
import Donations from "./pages/Donations";
import Incidents from "./pages/Incidents";
import Login from "./pages/Login";
import MapPage from "./pages/Map";
import MissingPersons from "./pages/MissingPersons";
import OfflineInfrastructure from "./pages/OfflineInfrastructure";
import Register from "./pages/Register";
import ResponseOperations from "./pages/ResponseOperations";
import RescueRequests from "./pages/RescueRequests";
import Shelters from "./pages/Shelters";
import UserHelp from "./pages/UserHelp";
import UserLogin from "./pages/UserLogin";
import UserRegister from "./pages/UserRegister";

const navigation = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, roles: ["ADMIN", "RESCUER"] },
  { name: "Live Map", path: "/map", icon: MapIcon, roles: ["ADMIN", "RESCUER"] },
  { name: "Incidents", path: "/incidents", icon: AlertTriangle, roles: ["ADMIN", "RESCUER"] },
  { name: "Missing Persons", path: "/missing-persons", icon: Users, roles: ["ADMIN", "RESCUER"] },
  {
    name: "Rescue Requests",
    path: "/rescue-requests",
    icon: HeartHandshake,
    roles: ["ADMIN", "RESCUER"],
  },
  { name: "Shelters", path: "/shelters", icon: Home, roles: ["ADMIN", "RESCUER"] },
  { name: "Donations", path: "/donations", icon: DollarSign, roles: ["ADMIN", "RESCUER"] },
  { name: "Response Operations", path: "/response-operations", icon: ClipboardList, roles: ["ADMIN", "RESCUER"] },
  { name: "Offline Infrastructure", path: "/offline", icon: Wifi, roles: ["ADMIN", "RESCUER"] },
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
  const visibleNavigation = navigation.filter((item) => !item.roles || item.roles.includes(user.role));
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
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/user-register" element={<UserRegister />} />
        <Route path="/help" element={<ProtectedRoute roles={["USER"]}><UserHelp /></ProtectedRoute>} />
        <Route
          element={
            <ProtectedRoute roles={["ADMIN", "RESCUER"]} redirectTo="/help">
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
          <Route path="/donations" element={<Donations />} />
          <Route path="/response-operations" element={<ResponseOperations />} />
          <Route path="/offline" element={<OfflineInfrastructure />} />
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
