import React, { useEffect, useState } from "react";
import {
    Card,
    Row,
    Col,
    Button,
    Modal,
    Form,
    Input,
    Space,
    message,
    Spin,
} from "antd";
import api from "../api/api";

const AdminDashboard = () => {
    const [paketList, setPaketList] = useState([]);
    const [selectedPaket, setSelectedPaket] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    // 🔹 Ambil data paket
    const fetchPaket = async () => {
        setLoading(true);
        try {
            const res = await api.get("/pakets");
            setPaketList(res.data);
        } catch (error) {
            console.error("Gagal memuat data paket:", error);
            message.error("Gagal memuat data paket!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPaket();
    }, []);

    // 🔹 Tambah / Ubah paket
    const handleSubmit = async (values) => {
        try {
            if (isEditMode && selectedPaket) {
                await api.put(`/pakets/${selectedPaket.id}`, values);
                message.success("Data paket berhasil diperbarui!");
            } else {
                await api.post("/pakets", values);
                message.success("Data paket berhasil ditambahkan!");
            }
            setIsModalVisible(false);
            setSelectedPaket(null);
            fetchPaket();
        } catch (err) {
            console.error("Gagal menyimpan data:", err);
            message.error("Gagal menyimpan data paket!");
        }
    };

    // 🔹 Pilih paket
    const handleSelectPaket = (paket) => {
        if (selectedPaket?.id === paket.id) {
            setSelectedPaket(null);
        } else {
            setSelectedPaket(paket);
        }
    };

    // 🔹 Edit paket
    const handleEdit = (paket) => {
        setIsEditMode(true);
        form.setFieldsValue(paket);
        setIsModalVisible(true);
    };

    // 🔹 Tambah paket
    const handleTambah = () => {
        form.resetFields();
        setIsEditMode(false);
        setIsModalVisible(true);
    };

    // 🔹 Hapus paket
    const handleDelete = (paket) => {
        Modal.confirm({
            title: "Yakin ingin menghapus paket ini?",
            content: `${paket.nama}`,
            okText: "Hapus",
            okType: "danger",
            cancelText: "Batal",
            onOk: async () => {
                try {
                    await api.delete(`/pakets/${paket.id}`);
                    message.success("Data paket berhasil dihapus!");
                    setSelectedPaket(null);
                    fetchPaket();
                } catch (err) {
                    console.error("Gagal menghapus paket:", err);
                    message.error("Gagal menghapus paket!");
                }
            },
        });
    };

    return (
        <div style={{ padding: 24 }}>
            <h2>Dashboard Admin - Kelola Paket Internet</h2>

            <div style={{ marginTop: 16, marginBottom: 20 }}>
                <Button type="primary" onClick={handleTambah}>
                    + Tambah Paket
                </Button>
            </div>

            {loading ? (
                <div style={{ textAlign: "center", marginTop: 50 }}>
                    <Spin size="large" />
                </div>
            ) : (
                <Row gutter={[16, 16]}>
                    {paketList.map((paket) => (
                        <Col xs={24} sm={12} md={8} lg={6} key={paket.id}>
                            <Card
                                hoverable
                                onClick={() => handleSelectPaket(paket)}
                                style={{
                                    borderRadius: 12,
                                    overflow: "hidden",
                                    cursor: "pointer",
                                    border:
                                        selectedPaket?.id === paket.id
                                            ? "2px solid #1677ff"
                                            : "1px solid #f0f0f0",
                                    boxShadow:
                                        selectedPaket?.id === paket.id
                                            ? "0 0 10px rgba(22,119,255,0.3)"
                                            : "0 4px 10px rgba(0,0,0,0.05)",
                                    transition: "all 0.3s ease",
                                }}
                                bodyStyle={{ padding: 0 }}
                            >
                                {/* Header abu-abu lembut */}
                                <div
                                    style={{
                                        backgroundColor: "#f5f5f5",
                                        padding: "14px 18px",
                                        borderBottom: "1px solid #e0e0e0",
                                    }}
                                >
                                    <h4 style={{ marginBottom: 4 }}>{paket.nama}</h4>
                                    <p style={{ margin: 0, fontWeight: 500 }}>
                                        {paket.unlimited ? "Unlimited" : `${paket.kuota} GB`} /{" "}
                                        {paket.durasi} Hari
                                    </p>
                                </div>

                                {/* Isi kartu */}
                                <div style={{ padding: 16 }}>
                                    <p style={{ marginBottom: 4 }}>
                                        <strong>Harga:</strong> Rp {paket.harga.toLocaleString()}
                                    </p>
                                    <p style={{ marginBottom: 4 }}>
                                        <strong>Durasi:</strong> {paket.durasi} Hari
                                    </p>
                                    <p style={{ marginBottom: 12 }}>
                                        <strong>Kuota:</strong>{" "}
                                        {paket.unlimited ? "Unlimited" : `${paket.kuota} GB`}
                                    </p>

                                    {/* Tombol aksi muncul saat dipilih */}
                                    {selectedPaket?.id === paket.id && (
                                        <Space>
                                            <Button
                                                type="primary"
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEdit(paket);
                                                }}
                                            >
                                                Ubah
                                            </Button>
                                            <Button
                                                danger
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDelete(paket);
                                                }}
                                            >
                                                Hapus
                                            </Button>
                                        </Space>
                                    )}
                                </div>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}

            {/* Modal Tambah / Edit Paket */}
            <Modal
                title={isEditMode ? "Ubah Paket" : "Tambah Paket Baru"}
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                onOk={() => form.submit()}
                okText={isEditMode ? "Simpan Perubahan" : "Tambah"}
                cancelText="Batal"
            >
                <Form form={form} layout="vertical" onFinish={handleSubmit}>
                    <Form.Item
                        label="Nama Paket"
                        name="nama"
                        rules={[{ required: true, message: "Nama paket wajib diisi!" }]}
                    >
                        <Input placeholder="Masukkan nama paket" />
                    </Form.Item>

                    <Form.Item label="Kuota (GB)" name="kuota">
                        <Input type="number" placeholder="Contoh: 5" />
                    </Form.Item>

                    <Form.Item
                        label="Durasi (Hari)"
                        name="durasi"
                        rules={[{ required: true, message: "Durasi wajib diisi!" }]}
                    >
                        <Input type="number" placeholder="Contoh: 30" />
                    </Form.Item>

                    <Form.Item
                        label="Harga (Rp)"
                        name="harga"
                        rules={[{ required: true, message: "Harga wajib diisi!" }]}
                    >
                        <Input type="number" placeholder="Masukkan harga paket" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminDashboard;
