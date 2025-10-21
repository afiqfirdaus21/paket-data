import React, { useEffect, useState } from "react";
import {
    Card,
    Row,
    Col,
    List,
    Button,
    Space,
    message,
    Spin,
    Typography,
    Modal,
    Tag,
} from "antd";
import {
    UserOutlined,
    ShoppingOutlined,
    DeleteOutlined,
    EditOutlined,
} from "@ant-design/icons";
import api from "../api/api";

const { Title, Text } = Typography;

const TransaksiCustomer = () => {
    const [customers, setCustomers] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [transaksiList, setTransaksiList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingTransaksi, setLoadingTransaksi] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);

    // 🔹 Ambil semua user dengan role "customer"
    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await api.get("/users");
            const onlyCustomers = res.data.filter((u) => u.role === "customer");
            setCustomers(onlyCustomers);
        } catch (err) {
            console.error("Gagal memuat data customer:", err);
            message.error("Gagal memuat data customer!");
        } finally {
            setLoading(false);
        }
    };

    // 🔹 Ambil riwayat transaksi berdasarkan ID customer
    const fetchTransaksiByCustomer = async (customer) => {
        setLoadingTransaksi(true);
        try {
            const res = await api.get("/transaksi");
            const filtered = res.data.filter(
                (trx) => trx.customer_id === customer.id
            );
            setTransaksiList(filtered);
        } catch (err) {
            console.error("Gagal memuat transaksi:", err);
            message.error("Gagal memuat riwayat transaksi customer!");
        } finally {
            setLoadingTransaksi(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const handleSelectCustomer = (customer) => {
        setSelectedCustomer(customer);
    };

    const handleLihatTransaksi = async () => {
        if (!selectedCustomer) {
            message.warning("Pilih customer terlebih dahulu!");
            return;
        }
        await fetchTransaksiByCustomer(selectedCustomer);
        setIsModalVisible(true);
    };

    const handleCloseModal = () => {
        setIsModalVisible(false);
        setTransaksiList([]);
    };

    const handleHapusCustomer = async (id) => {
        Modal.confirm({
            title: "Hapus Customer",
            content: "Apakah kamu yakin ingin menghapus customer ini?",
            okText: "Ya, Hapus",
            cancelText: "Batal",
            okType: "danger",
            onOk: async () => {
                try {
                    await api.delete(`/users/${id}`);
                    message.success("Customer berhasil dihapus");
                    fetchCustomers();
                    setSelectedCustomer(null);
                } catch (err) {
                    console.error(err);
                    message.error("Gagal menghapus customer");
                }
            },
        });
    };

    const handleUbahCustomer = (customer) => {
        message.info(`Fitur ubah data untuk ${customer.nama} akan segera tersedia`);
    };

    return (
        <div>
            <Title level={3}>Kelola Customer & Transaksi</Title>
            <Text type="secondary">
                Pilih salah satu customer untuk melihat detail dan riwayat transaksinya.
            </Text>

            <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
                {/* 🔹 Daftar Customer */}
                <Col span={8}>
                    <Card title="Daftar Customer" style={{ minHeight: "70vh" }}>
                        {loading ? (
                            <div style={{ textAlign: "center", marginTop: 50 }}>
                                <Spin size="large" />
                            </div>
                        ) : (
                            <List
                                dataSource={customers}
                                renderItem={(customer) => (
                                    <List.Item
                                        style={{
                                            cursor: "pointer",
                                            backgroundColor:
                                                selectedCustomer?.id === customer.id
                                                    ? "#f0f9ff"
                                                    : "white",
                                            borderRadius: 8,
                                            padding: 12,
                                            marginBottom: 6,
                                            border:
                                                selectedCustomer?.id === customer.id
                                                    ? "1px solid #1677ff"
                                                    : "1px solid #f0f0f0",
                                            transition: "0.2s",
                                        }}
                                        onClick={() => handleSelectCustomer(customer)}
                                    >
                                        <List.Item.Meta
                                            avatar={<UserOutlined style={{ fontSize: 22 }} />}
                                            title={<strong>{customer.nama}</strong>}
                                            description={
                                                <>
                                                    <Text type="secondary">{customer.email}</Text>
                                                    <br />
                                                    <Tag color="blue">{customer.role}</Tag>
                                                </>
                                            }
                                        />
                                    </List.Item>
                                )}
                            />
                        )}
                    </Card>
                </Col>

                {/* 🔹 Detail Customer */}
                <Col span={16}>
                    <Card
                        title={
                            selectedCustomer
                                ? `Detail Customer - ${selectedCustomer.nama}`
                                : "Detail Customer"
                        }
                        style={{ minHeight: "70vh" }}
                    >
                        {selectedCustomer ? (
                            <>
                                <p><strong>ID:</strong> {selectedCustomer.id}</p>
                                <p><strong>Nama:</strong> {selectedCustomer.nama}</p>
                                <p><strong>Email:</strong> {selectedCustomer.email}</p>
                                <p><strong>Password:</strong> {selectedCustomer.password}</p>
                                <p><strong>Role:</strong> {selectedCustomer.role}</p>

                                <Space style={{ marginTop: 20 }}>
                                    <Button
                                        type="primary"
                                        icon={<ShoppingOutlined />}
                                        onClick={handleLihatTransaksi}
                                    >
                                        Lihat Transaksi
                                    </Button>
                                    <Button
                                        icon={<EditOutlined />}
                                        onClick={() => handleUbahCustomer(selectedCustomer)}
                                    >
                                        Ubah Data
                                    </Button>
                                    <Button
                                        danger
                                        icon={<DeleteOutlined />}
                                        onClick={() =>
                                            handleHapusCustomer(selectedCustomer.id)
                                        }
                                    >
                                        Hapus
                                    </Button>
                                </Space>
                            </>
                        ) : (
                            <p>Pilih customer dari daftar untuk melihat detail.</p>
                        )}
                    </Card>
                </Col>
            </Row>

            {/* 🔹 Modal Riwayat Transaksi */}
            <Modal
                title={`Riwayat Transaksi - ${selectedCustomer?.nama || ""}`}
                open={isModalVisible}
                onCancel={handleCloseModal}
                footer={[
                    <Button key="close" onClick={handleCloseModal}>
                        Tutup
                    </Button>,
                ]}
                width={700}
            >
                {loadingTransaksi ? (
                    <div style={{ textAlign: "center", marginTop: 50 }}>
                        <Spin size="large" />
                    </div>
                ) : transaksiList.length > 0 ? (
                    <List
                        itemLayout="vertical"
                        dataSource={transaksiList}
                        renderItem={(trx) => (
                            <Card
                                key={trx.id}
                                style={{
                                    marginBottom: 12,
                                    borderLeft: "5px solid #1677ff",
                                    backgroundColor:
                                        trx.status === "Selesai"
                                            ? "#f6ffed"
                                            : "#fffbe6",
                                }}
                            >
                                <Row>
                                    <Col span={16}>
                                        <Text strong>{trx.paket_nama}</Text>
                                        <br />
                                        <Text type="secondary">
                                            Kuota: {trx.kuota} GB | Durasi: {trx.durasi} Hari
                                        </Text>
                                    </Col>
                                    <Col span={8} style={{ textAlign: "right" }}>
                                        <Text strong>
                                            Rp {trx.harga?.toLocaleString()}
                                        </Text>
                                        <br />
                                        <Tag
                                            color={
                                                trx.status === "Selesai"
                                                    ? "green"
                                                    : "orange"
                                            }
                                        >
                                            {trx.status}
                                        </Tag>
                                    </Col>
                                </Row>
                                <div style={{ marginTop: 8 }}>
                                    <Text type="secondary">
                                        Tanggal: {trx.tanggal}
                                    </Text>
                                </div>
                            </Card>
                        )}
                    />
                ) : (
                    <p>Tidak ada riwayat transaksi untuk customer ini.</p>
                )}
            </Modal>
        </div>
    );
};

export default TransaksiCustomer;
