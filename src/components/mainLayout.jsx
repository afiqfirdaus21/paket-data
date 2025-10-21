import React from "react";
import { Layout, Menu, Button } from "antd";
import { Outlet, useNavigate } from "react-router-dom";
import {
    DashboardOutlined,
    ShoppingCartOutlined,
    SettingOutlined,
    LogoutOutlined,
} from "@ant-design/icons";

const { Sider, Content, Header } = Layout;

const MainLayout = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));

    const handleLogout = () => {
        localStorage.removeItem("user");
        navigate("/login");
    };

    const menuItems =
        user?.role === "admin"
            ? [
                {
                    key: "admin-dashboard",
                    icon: <DashboardOutlined />,
                    label: "Dashboard",
                    path: "/admin-dashboard",
                },
                {
                    key: "kelola-paket",
                    icon: <SettingOutlined />,
                    label: "Kelola Customer",
                    path: "/kelola-paket",
                },
            ]
            : [
                {
                    key: "dashboard",
                    icon: <DashboardOutlined />,
                    label: "Dashboard",
                    path: "/dashboard",
                },
                {
                    key: "transaksi",
                    icon: <ShoppingCartOutlined />,
                    label: "Transaksi",
                    path: "/transaksi",
                },
            ];

    // Warna lembut untuk header
    const headerStyle =
        user?.role === "admin"
            ? {
                background: "#f5f5f5",
                color: "#333",
            }
            : {
                background: "#f9f9f9",
                color: "#333",
            };

    return (
        <Layout style={{ minHeight: "100vh" }}>
            {/* Sidebar tetap di sisi kiri */}
            <Sider
                width={230}
                style={{
                    position: "fixed",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    height: "100vh",
                    backgroundColor: "#001529",
                    color: "#fff",
                    zIndex: 1000,
                    overflow: "auto",
                }}
            >
                {/* Header Sidebar */}
                <div
                    style={{
                        height: 64,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        fontWeight: "bold",
                        fontSize: 18,
                        color: "#fff",
                        borderBottom: "1px solid rgba(255,255,255,0.2)",
                    }}
                >
                    {user?.role === "admin" ? "Admin Menu" : "Customer Menu"}
                </div>

                {/* Menu Navigasi */}
                <Menu
                    theme="dark"
                    mode="inline"
                    style={{ backgroundColor: "#001529" }}
                    selectedKeys={[window.location.pathname.replace("/", "")]}
                    onClick={({ key }) => {
                        const item = menuItems.find((m) => m.key === key);
                        if (item) navigate(item.path);
                    }}
                    items={menuItems.map((item) => ({
                        key: item.key,
                        icon: item.icon,
                        label: item.label,
                    }))}
                />

                {/* Tombol Logout */}
                <div
                    style={{
                        padding: 16,
                        borderTop: "1px solid rgba(255,255,255,0.2)",
                    }}
                >
                    <Button
                        type="primary"
                        danger
                        icon={<LogoutOutlined />}
                        onClick={handleLogout}
                        block
                    >
                        Logout
                    </Button>
                </div>
            </Sider>

            {/* Area utama */}
            <Layout
                style={{
                    marginLeft: 230, // beri ruang sidebar
                    minHeight: "100vh",
                    backgroundColor: "#f0f2f5",
                }}
            >
                {/* Header tetap di atas */}
                <Header
                    style={{
                        ...headerStyle,
                        position: "fixed",
                        top: 0,
                        left: 230,
                        right: 0,
                        height: 64,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0 20px",
                        fontWeight: "bold",
                        fontSize: 16,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        zIndex: 999,
                    }}
                >
                    <span>Selamat datang, {user?.nama || "Pengguna"} 👋</span>
                </Header>

                {/* Konten yang bisa digulir */}
                <Content
                    style={{
                        marginTop: 84, // jarak agar tidak tertutup header
                        padding: "20px",
                        background: "#fff",
                        minHeight: "calc(100vh - 84px)",
                        overflowY: "auto",
                        borderRadius: 8,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                    }}
                >
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
};

export default MainLayout;
