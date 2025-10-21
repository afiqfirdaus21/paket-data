import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";

/**
 * usage:
 * <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
 *   <Route path="/admin-dashboard" element={<AdminDashboard />} />
 * </Route>
 */
const ProtectedRoute = ({ allowedRoles }) => {
    const { user } = useContext(AuthContext);

    if (!user) {
        // belum login -> arahkan ke login
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // tidak punya akses role -> arahkan ke dashboard sesuai role
        if (user.role === "admin") return <Navigate to="/admin-dashboard" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    // boleh akses -> render children routes
    return <Outlet />;
};

export default ProtectedRoute;
