import React from "react";
import { Layout, Menu } from "antd";
import { Outlet, useNavigate } from "react-router-dom";
import {
    DashboardOutlined,
    BoxPlotOutlined,
    UserOutlined,
    ShoppingOutlined,
    LogoutOutlined,
} from "@ant-design/icons";

const { Sider, Content, Header } = Layout;

const AdminLayout = () => {
    const navigate = useNavigate();

    const menuItems = [
        {
            key: "1",
            icon: <DashboardOutlined />,
            label: "Dashboard",
            onClick: () => navigate("/admin-dashboard"),
        },
        {
            key: "2",
            icon: <BoxPlotOutlined />,
            label: "Customer",
            onClick: () => navigate("/transaksi-customer"),
        },
        // {
        //     key: "3",
        //     icon: <ShoppingOutlined />,
        //     label: "Transaksi Customer",
        //     onClick: () => navigate("/transaksi-customer"),
        // },
        {
            key: "4",
            icon: <UserOutlined />,
            label: "Kelola User",
            onClick: () => navigate("/kelola-user"),
        },
        {
            key: "5",
            icon: <LogoutOutlined />,
            label: "Logout",
            onClick: () => {
                localStorage.removeItem("user");
                navigate("/login");
            },
        },
    ];


    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sider theme="dark">
                <div
                    style={{
                        color: "white",
                        fontSize: 18,
                        textAlign: "center",
                        margin: "16px 0",
                    }}
                >
                    Admin Panel
                </div>
                <Menu theme="dark" mode="inline" items={menuItems} />
            </Sider>
            <Layout>
                <Header
                    style={{
                        background: "#fff",
                        textAlign: "center",
                        fontSize: "1.2rem",
                        fontWeight: "bold",
                    }}
                >
                    Dashboard Admin
                </Header>
                <Content style={{ padding: "20px" }}>
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
};

export default AdminLayout;
