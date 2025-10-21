import React, { useState } from "react";
import { Form, Input, Button, Typography, message, Card } from "antd";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const { Title, Text } = Typography;

const Register = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (values) => {
        setLoading(true);
        try {
            // Ambil semua user dari server untuk cek email duplikat
            const res = await api.get("/users");
            const users = res.data || [];

            // Cek apakah email sudah digunakan
            const existingUser = users.find(
                (u) => u.email.toLowerCase().trim() === values.email.toLowerCase().trim()
            );

            if (existingUser) {
                message.warning("Email sudah terdaftar, silakan gunakan email lain!");
                return;
            }

            // Buat user baru dengan role default = customer
            const newUser = {
                ...values,
                id: Date.now(),
                role: "customer", // otomatis customer
            };

            await api.post("/users", newUser);
            message.success("Registrasi berhasil! Silakan login.");

            // Redirect ke halaman login
            navigate("/login");
        } catch (err) {
            console.error("Error saat registrasi:", err);
            message.error("Terjadi kesalahan saat menyimpan data.");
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
                    width: 400,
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
                    Register
                </Title>
                <Text type="secondary">Buat akun baru untuk melanjutkan</Text>

                <Form layout="vertical" onFinish={handleRegister} style={{ marginTop: 20 }}>
                    <Form.Item
                        label="Nama Lengkap"
                        name="nama"
                        rules={[{ required: true, message: "Masukkan nama lengkap Anda!" }]}
                    >
                        <Input placeholder="Masukkan nama lengkap" />
                    </Form.Item>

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
                        Register
                    </Button>

                    <div style={{ textAlign: "center", marginTop: 15 }}>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                            Sudah punya akun?{" "}
                            <a
                                onClick={() => navigate("/login")}
                                style={{ color: "#1677ff", cursor: "pointer" }}
                            >
                                Login di sini
                            </a>
                        </Text>
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default Register;
