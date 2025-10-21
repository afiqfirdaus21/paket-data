import React, { useEffect, useState } from "react";
import { Card, List, message, Spin } from "antd";
import axios from "axios";

const TransaksiCustomer = () => {
    const [customers, setCustomers] = useState([]);
    const [transaksi, setTransaksi] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [loading, setLoading] = useState(false);

    // 🔹 Ambil data customer (dari users)
    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:3001/users");
            const onlyCustomers = res.data.filter((u) => u.role === "customer");
            setCustomers(onlyCustomers);
        } catch (err) {
            console.error("Gagal memuat data customer:", err);
            message.error("Gagal memuat data customer!");
        } finally {
            setLoading(false);
        }
    };

    // 🔹 Ambil semua transaksi
    const fetchTransaksi = async () => {
        try {
            const res = await axios.get("http://localhost:3001/transaksi");
            setTransaksi(res.data);
        } catch (err) {
            console.error("Gagal memuat transaksi:", err);
        }
    };

    useEffect(() => {
        fetchCustomers();
        fetchTransaksi();
    }, []);

    // 🔹 Saat customer diklik
    const handleSelectCustomer = (customer) => {
        setSelectedCustomer(customer);
    };

    // 🔹 Filter transaksi untuk customer yang dipilih
    const transaksiCustomer = selectedCustomer
        ? transaksi.filter((t) => t.customer === selectedCustomer.nama)
        : [];

    return (
        <div className="p-4">
            <h2 className="text-lg font-semibold mb-4">Transaksi Customer</h2>
            <p>Pilih salah satu customer untuk melihat riwayat transaksinya.</p>

            <div className="grid grid-cols-2 gap-6 mt-4">
                {/* Daftar Customer */}
                <Card title="Daftar Customer" bordered>
                    {loading ? (
                        <Spin />
                    ) : (
                        <List
                            dataSource={customers}
                            renderItem={(item) => (
                                <List.Item
                                    onClick={() => handleSelectCustomer(item)}
                                    style={{
                                        cursor: "pointer",
                                        backgroundColor:
                                            selectedCustomer?.id === item.id ? "#e6f7ff" : "white",
                                        borderRadius: 8,
                                        padding: "10px 15px",
                                        marginBottom: 8,
                                        border: "1px solid #f0f0f0",
                                    }}
                                >
                                    <div>
                                        <strong>{item.nama}</strong>
                                        <div style={{ fontSize: "0.85em", color: "#888" }}>
                                            {item.email}
                                        </div>
                                    </div>
                                </List.Item>
                            )}
                        />
                    )}
                </Card>

                {/* Detail Riwayat Transaksi */}
                <Card title="Detail Riwayat Transaksi" bordered>
                    {selectedCustomer ? (
                        transaksiCustomer.length > 0 ? (
                            <List
                                dataSource={transaksiCustomer}
                                renderItem={(item) => (
                                    <List.Item>
                                        <div>
                                            <strong>{item.nama}</strong> — {item.provider}
                                            <div>Nomor HP: {item.nomorHp}</div>
                                            <div>Durasi: {item.durasi} hari</div>
                                            <div>Harga: Rp {item.harga.toLocaleString()}</div>
                                            <div>Tanggal: {item.tanggal}</div>
                                        </div>
                                    </List.Item>
                                )}
                            />
                        ) : (
                            <p>Customer ini belum memiliki transaksi.</p>
                        )
                    ) : (
                        <p>Pilih customer dari daftar untuk melihat riwayat transaksi.</p>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default TransaksiCustomer;
