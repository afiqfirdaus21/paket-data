import React, { createContext, useEffect, useState } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null;
        } catch {
            return null;
        }
    });

    // Sinkron ke localStorage saat user berubah
    useEffect(() => {
        if (user) localStorage.setItem("user", JSON.stringify(user));
        else localStorage.removeItem("user");
    }, [user]);

    const login = (userData) => {
        // userData: object hasil login dari API { nama, role, ... }
        setUser(userData);
        // localStorage akan diupdate oleh efek useEffect
    };

    const logout = () => {
        setUser(null);
        // localStorage dihapus oleh efek useEffect
    };

    return (
        <AuthContext.Provider value={{ user, setUser, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
