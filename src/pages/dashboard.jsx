import React, { useEffect, useState } from "react";
import { Descriptions } from "antd";

import {
    Card,
    Row,
    Col,
    Button,
    Modal,
    Select,
    Input,
    message,
    Spin,
    Typography,
} from "antd";
import {
    ClockCircleOutlined,
    DatabaseOutlined,
    InfoCircleOutlined,
} from "@ant-design/icons";
import api from "../api/api";

const { Title, Text } = Typography;

const CustomerDashboard = () => {
    const [pakets, setPakets] = useState([]);
    const [filteredPakets, setFilteredPakets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedPaket, setSelectedPaket] = useState(null);
    const [provider, setProvider] = useState("");
    const [nomorHp, setNomorHp] = useState("");
    const [filterDurasi, setFilterDurasi] = useState("");
    const [filterKuota, setFilterKuota] = useState("");
    const [sortHarga, setSortHarga] = useState("");

    useEffect(() => {
        fetchPakets();
    }, []);

    const fetchPakets = async () => {
        setLoading(true);
        try {
            const res = await api.get("/pakets");
            const sorted = sortByDurasiKategori(res.data);
            setPakets(sorted);
            setFilteredPakets(sorted);
        } catch (err) {
            console.error("Gagal memuat paket:", err);
            message.error("Gagal memuat daftar paket!");
        } finally {
            setLoading(false);
        }
    };

    const sortByDurasiKategori = (data) => {
        return [...data].sort((a, b) => {
            const getKategori = (paket) => {
                if (paket.unlimited) return 3;
                if (paket.durasi <= 7) return 1;
                if (paket.durasi <= 30) return 2;
                return 2;
            };
            return getKategori(a) - getKategori(b);
        });
    };

    // 🔍 Filter dan sorting
    useEffect(() => {
        let data = [...pakets];

        if (filterDurasi === "1-7") data = data.filter((p) => p.durasi <= 7);
        else if (filterDurasi === "1-30") data = data.filter((p) => p.durasi <= 30);
        else if (filterDurasi === "31-60") data = data.filter((p) => p.durasi <= 60);
        else if (filterDurasi === "61-180") data = data.filter((p) => p.durasi <= 180);
        else if (filterDurasi === "180+") data = data.filter((p) => p.durasi > 180);
        else if (filterDurasi === "unlimited")
            data = data.filter((p) => p.unlimited === true);

        if (filterKuota === "1-10") data = data.filter((p) => p.kuota <= 10);
        else if (filterKuota === "1-30") data = data.filter((p) => p.kuota <= 30);
        else if (filterKuota === "1-100") data = data.filter((p) => p.kuota <= 100);
        else if (filterKuota === "100+") data = data.filter((p) => p.kuota > 100);

        if (sortHarga === "termurah") data.sort((a, b) => a.harga - b.harga);
        else if (sortHarga === "termahal") data.sort((a, b) => b.harga - a.harga);
        else data = sortByDurasiKategori(data);

        setFilteredPakets(data);
    }, [filterDurasi, filterKuota, sortHarga, pakets]);

    const showModal = (paket) => {
        setSelectedPaket(paket);
        setIsModalVisible(true);
    };

    const handleOk = async () => {
        if (!provider || !nomorHp) {
            message.warning("Harap pilih provider dan isi nomor HP terlebih dahulu!");
            return;
        }
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            await api.post("/transaksi", {
                customer: user.nama,
                paketId: selectedPaket.id,
                nama: selectedPaket.nama,
                durasi: selectedPaket.durasi,
                harga: selectedPaket.harga,
                provider,
                nomorHp,
                tanggal: new Date().toLocaleString(),
            });
            message.success(
                `Berhasil membeli ${selectedPaket.nama} untuk nomor ${nomorHp}`
            );
            setIsModalVisible(false);
            setProvider("");
            setNomorHp("");
        } catch (err) {
            console.error("Gagal menyimpan transaksi:", err);
            message.error("Gagal membeli paket!");
        }
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setProvider("");
        setNomorHp("");
    };

    return (
        <div style={{ padding: 24 }}>
            <Title level={3}>Daftar Paket Internet</Title>

            {/* 🔽 Filter & Sorter */}
            <Row gutter={[10, 10]} style={{ marginBottom: 20 }}>
                <Col xs={24} sm={8}>
                    <Select
                        value={filterDurasi}
                        onChange={setFilterDurasi}
                        placeholder="Filter Durasi"
                        style={{ width: "100%" }}
                        allowClear
                    >
                        <Select.Option value="1-7">1 - 7 Hari</Select.Option>
                        <Select.Option value="1-30">1 - 30 Hari</Select.Option>
                        <Select.Option value="31-60">31 - 60 Hari</Select.Option>
                        <Select.Option value="61-180">61 - 180 Hari</Select.Option>
                        <Select.Option value="180+">180+ Hari</Select.Option>
                        <Select.Option value="unlimited">Unlimited</Select.Option>
                    </Select>
                </Col>
                <Col xs={24} sm={8}>
                    <Select
                        value={filterKuota}
                        onChange={setFilterKuota}
                        placeholder="Filter Kuota"
                        style={{ width: "100%" }}
                        allowClear
                    >
                        <Select.Option value="1-10">1 - 10 GB</Select.Option>
                        <Select.Option value="1-30">1 - 30 GB</Select.Option>
                        <Select.Option value="1-100">1 - 100 GB</Select.Option>
                        <Select.Option value="100+">100+ GB</Select.Option>
                    </Select>
                </Col>
                <Col xs={24} sm={8}>
                    <Select
                        value={sortHarga}
                        onChange={setSortHarga}
                        placeholder="Urutkan Harga"
                        style={{ width: "100%" }}
                        allowClear
                    >
                        <Select.Option value="termurah">Termurah ke Termahal</Select.Option>
                        <Select.Option value="termahal">Termahal ke Termurah</Select.Option>
                    </Select>
                </Col>
            </Row>

            {loading ? (
                <div style={{ textAlign: "center", marginTop: 50 }}>
                    <Spin size="large" />
                </div>
            ) : (
                <Row gutter={[16, 16]}>
                    {filteredPakets.map((paket) => (
                        <Col xs={24} sm={12} md={8} lg={6} key={paket.id}>
                            <Card
                                hoverable
                                style={{
                                    borderRadius: 12,
                                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                                    overflow: "hidden",
                                    border: "1px solid #f0f0f0",
                                }}
                                bodyStyle={{ padding: 0 }}
                            >
                                {/* HEADER ABU-ABU */}
                                <div
                                    style={{
                                        backgroundColor: "#f5f5f5",
                                        padding: "16px 20px",
                                        borderBottom: "1px solid #e0e0e0",
                                    }}
                                >
                                    <Title level={5} style={{ marginBottom: 4 }}>
                                        {paket.nama}
                                    </Title>
                                    <Text strong>
                                        {paket.unlimited ? "Unlimited" : `${paket.kuota}GB`} /{" "}
                                        {paket.durasi} Hari
                                    </Text>
                                </div>

                                {/* BODY ISI */}
                                <div style={{ padding: 20 }}>
                                    {/* Keuntungan */}
                                    <div style={{ marginBottom: 12 }}>
                                        <Text strong style={{ display: "block", marginBottom: 6 }}>
                                            KEUNTUNGAN
                                        </Text>
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                marginBottom: 4,
                                            }}
                                        >
                                            <ClockCircleOutlined
                                                style={{ color: "#ff4d4f", marginRight: 8 }}
                                            />
                                            <Text>
                                                Masa berlaku <strong>{paket.durasi} Hari</strong>
                                            </Text>
                                        </div>
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                marginBottom: 4,
                                            }}
                                        >
                                            <DatabaseOutlined
                                                style={{ color: "#ff4d4f", marginRight: 8 }}
                                            />
                                            <Text>
                                                Kuota utama{" "}
                                                <strong>
                                                    {paket.unlimited ? "Unlimited" : `${paket.kuota} GB`}
                                                </strong>
                                            </Text>
                                        </div>
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                            <InfoCircleOutlined
                                                style={{ color: "#ff4d4f", marginRight: 8 }}
                                            />
                                            <Text>Jaringan stabil & cepat</Text>
                                        </div>
                                    </div>

                                    {/* Harga */}
                                    <div style={{ marginBottom: 10 }}>
                                        <Text strong style={{ display: "block" }}>
                                            HARGA
                                        </Text>
                                        <Text
                                            style={{
                                                color: "#ff4d4f",
                                                fontSize: 18,
                                                fontWeight: "bold",
                                            }}
                                        >
                                            Rp {paket.harga.toLocaleString()} / {paket.durasi} Hari
                                        </Text>
                                    </div>

                                    {/* Catatan */}
                                    <div style={{ marginBottom: 12 }}>
                                        <Text strong>Catatan</Text>
                                        <br />
                                        <Text type="secondary">
                                            Paket berlaku untuk semua jaringan dan area.
                                        </Text>
                                    </div>

                                    {/* Tombol Beli */}
                                    <Button
                                        type="primary"
                                        danger
                                        block
                                        style={{
                                            borderRadius: 20,
                                            fontWeight: "bold",
                                            backgroundColor: "#ff4d4f",
                                            border: "none",
                                        }}
                                        onClick={() => showModal(paket)}
                                    >
                                        Beli
                                    </Button>
                                </div>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}

            {/* Modal Pembelian */}
            <Modal
                title="Pembelian Paket Internet"
                open={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                okText="Beli Sekarang"
                cancelText="Batal"
            >
                {/* Detail Paket */}
                {/* Detail Paket */}
                <div
                    style={{
                        background: "linear-gradient(135deg, #f8fafc, #eef2ff)",
                        padding: "16px 20px",
                        borderRadius: 10,
                        marginBottom: 20,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                        transition: "all 0.3s ease",
                    }}
                >
                    <h3 style={{ marginBottom: 12, color: "#1e3a8a", fontWeight: "bold" }}>
                        Detail Paket Internet 📦
                    </h3>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <p style={{ margin: 0 }}>
                            <strong>Nama Paket:</strong>{" "}
                            <span style={{ color: "#334155" }}>{selectedPaket?.nama || "-"}</span>
                        </p>

                        <p style={{ margin: 0 }}>
                            <strong>Harga:</strong>{" "}
                            <span style={{ color: "#16a34a", fontWeight: "bold" }}>
                                Rp {selectedPaket?.harga?.toLocaleString() || "0"}
                            </span>
                        </p>

                        <p style={{ margin: 0 }}>
                            <strong>Kuota:</strong>{" "}
                            <span style={{ color: "#334155" }}>{selectedPaket?.kuota || "-"}</span>
                        </p>

                        <p style={{ margin: 0 }}>
                            <strong>Masa Aktif:</strong>{" "}
                            <span style={{ color: "#334155" }}>{selectedPaket?.durasi || "-"}</span>
                        </p>

                        <p style={{ marginTop: 8, marginBottom: 0 }}>
                            <strong>Deskripsi:</strong>{" "}
                            <span style={{ color: "#475569", fontStyle: "italic" }}>
                                {selectedPaket?.deskripsi || "Paket berlaku untuk semua jaringan dan area."}
                            </span>
                        </p>
                    </div>
                </div>



                {/* Pilihan Provider */}
                <Select
                    placeholder="Pilih Provider"
                    value={provider}
                    onChange={(value) => setProvider(value)}
                    style={{ width: "100%", marginBottom: 10 }}
                >
                    <Select.Option value="Telkomsel">Telkomsel</Select.Option>
                    <Select.Option value="XL">XL</Select.Option>
                    <Select.Option value="Indosat">Indosat</Select.Option>
                    <Select.Option value="Tri">Tri</Select.Option>
                    <Select.Option value="Axis">Axis</Select.Option>
                    <Select.Option value="Smartfren">Smartfren</Select.Option>
                </Select>

                {/* Input Nomor HP */}
                <Input
                    placeholder="Masukkan nomor HP..."
                    value={nomorHp}
                    onChange={(e) => setNomorHp(e.target.value)}
                />
            </Modal>

        </div>
    );
};

export default CustomerDashboard;
