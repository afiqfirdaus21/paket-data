import React, { useState } from "react";
import { Form, Input, Button, Typography, message, Card } from "antd";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const { Title, Text } = Typography;

const Login = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (values) => {
        setLoading(true);
        try {
            // 🔍 Ambil semua user dari database (mock API)
            const res = await api.get("/users");
            const users = res.data || [];

            // 🔎 Cari user berdasarkan email (case-insensitive)
            const user = users.find(
                (u) => u.email?.toLowerCase().trim() === values.email.toLowerCase().trim()
            );

            if (!user) {
                message.error("Email tidak terdaftar!");
                return;
            }

            // 🔐 Cek password
            if (user.password !== values.password) {
                message.error("Password salah! Silakan coba lagi.");
                return;
            }

            // ✅ Simpan user ke localStorage
            localStorage.setItem("user", JSON.stringify(user));
            message.success(`Selamat datang, ${user.nama || "User"}!`);

            // 🚀 Redirect sesuai role
            if (user.role === "admin") {
                navigate("/admin-dashboard");
            } else if (user.role === "customer" || user.role === "user") {
                navigate("/dashboard");
            } else {
                message.warning("Role tidak dikenali. Mengarahkan ke halaman utama...");
                navigate("/");
            }
        } catch (err) {
            console.error("Error saat login:", err);
            message.error("Terjadi kesalahan saat menghubungi server!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                height: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "linear-gradient(135deg, #dcdcdc, #89f7fe, #66a6ff)",
            }}
        >
            <Card
                style={{
                    width: 360,
                    padding: "25px 25px 30px 25px",
                    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.25)",
                    borderRadius: 12,
                    textAlign: "center",
                    background: "#ffffffd9",
                    backdropFilter: "blur(8px)",
                }}
            >
                <Title
                    level={3}
                    style={{
                        marginBottom: 8,
                        background: "linear-gradient(90deg, #007bff, #66a6ff)",
                        WebkitBackgroundClip: "text",
                        color: "transparent",
                        fontWeight: "bold",
                    }}
                >
                    Login
                </Title>
                <Text type="secondary">Masuk ke akun Anda</Text>

                <Form layout="vertical" onFinish={handleLogin} style={{ marginTop: 20 }}>
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            { required: true, message: "Masukkan email Anda!" },
                            { type: "email", message: "Format email tidak valid!" },
                        ]}
                    >
                        <Input placeholder="Masukkan email" />
                    </Form.Item>

                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[{ required: true, message: "Masukkan password Anda!" }]}
                    >
                        <Input.Password placeholder="Masukkan password" />
                    </Form.Item>

                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        block
                        style={{
                            backgroundColor: "#1677ff",
                            borderRadius: 6,
                            height: 40,
                            fontWeight: 500,
                        }}
                    >
                        Login
                    </Button>

                    <div style={{ textAlign: "center", marginTop: 15 }}>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                            Belum punya akun?{" "}
                            <a
                                onClick={() => navigate("/register")}
                                style={{ color: "#1677ff", cursor: "pointer" }}
                            >
                                Daftar di sini
                            </a>
                        </Text>
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default Login;
