import React, { useContext } from "react";
import { Routes, Route, Navigate, BrowserRouter } from "react-router-dom";
import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/dashboard";
import Transaksi from "./pages/transaksi";
import KelolaPaket from "./pages/kelolaPaket";
import MainLayout from "./components/mainLayout";
import AdminDashboard from "./pages/adminDashboard";
import { AuthContext } from "./context/authContext";

// 🔒 Komponen ProtectedRoute global
const ProtectedRoute = ({ element, allowedRoles }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    // Belum login
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Role tidak sesuai, arahkan ke halaman sesuai role
    return (
      <Navigate
        to={user.role === "admin" ? "/admin-dashboard" : "/dashboard"}
        replace
      />
    );
  }

  return element;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Auth (tanpa layout) */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Halaman utama dengan layout */}
        <Route element={<MainLayout />}>
          {/* ROUTE CUSTOMER */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute
                element={<Dashboard />}
                allowedRoles={["customer"]}
              />
            }
          />
          <Route
            path="/transaksi"
            element={
              <ProtectedRoute
                element={<Transaksi />}
                allowedRoles={["customer"]}
              />
            }
          />

          {/* ROUTE ADMIN */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute
                element={<AdminDashboard />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/kelola-paket"
            element={
              <ProtectedRoute
                element={<KelolaPaket />}
                allowedRoles={["admin"]}
              />
            }
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
