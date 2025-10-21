import React, { useEffect, useState } from "react";
import { Table, Button, message, DatePicker, Space } from "antd";
import dayjs from "dayjs";
import api from "../api/api";

const { RangePicker } = DatePicker;

const Transaksi = () => {
    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [tanggalRange, setTanggalRange] = useState([]);
    const user = JSON.parse(localStorage.getItem("user"));

    // Ambil data transaksi
    const getData = async () => {
        try {
            let res;
            if (user.role === "admin") {
                // Admin melihat semua transaksi
                res = await api.get("/transaksi");
            } else {
                // Customer hanya melihat transaksinya sendiri
                res = await api.get("/transaksi", {
                    params: { customer: user.nama },
                });
            }

            // Urutkan dari terbaru ke terlama
            const sortedData = res.data.sort(
                (a, b) => new Date(b.tanggal) - new Date(a.tanggal)
            );
            setData(sortedData);
            setFilteredData(sortedData);
        } catch (error) {
            message.error("Gagal memuat data transaksi");
        }
    };

    useEffect(() => {
        getData();
    }, []);

    // Hapus transaksi (hanya admin)
    const hapusTransaksi = async (id) => {
        try {
            await api.delete(`/transaksi/${id}`);
            message.success("Transaksi dihapus!");
            getData();
        } catch {
            message.error("Gagal menghapus transaksi");
        }
    };

    // Filter tanggal
    const handleFilterTanggal = (dates) => {
        setTanggalRange(dates);
        if (!dates || dates.length === 0) {
            setFilteredData(data);
            return;
        }

        const [start, end] = dates;
        const filtered = data.filter((item) => {
            const tgl = dayjs(item.tanggal);
            return (
                tgl.isAfter(start.startOf("day")) && tgl.isBefore(end.endOf("day"))
            );
        });

        setFilteredData(filtered);
    };

    // Kolom tabel dinamis sesuai role
    const columns = [
        {
            title: "Nama Paket",
            dataIndex: "nama",
        },
        {
            title: "Durasi",
            dataIndex: "durasi",
            render: (durasi) => `${durasi} Hari`,
        },
        {
            title: "Provider",
            dataIndex: "provider",
        },
        {
            title: "Nomor HP",
            dataIndex: "nomorHp",
        },
        {
            title: "Harga",
            dataIndex: "harga",
            render: (harga) => `Rp ${Number(harga).toLocaleString("id-ID")}`,
        },
        {
            title: "Tanggal",
            dataIndex: "tanggal",
            sorter: (a, b) => new Date(a.tanggal) - new Date(b.tanggal),
            defaultSortOrder: "descend",
            render: (tanggal) =>
                new Date(tanggal).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                }),
        },
    ];

    // Tambahkan kolom Aksi hanya untuk admin
    if (user.role === "admin") {
        columns.push({
            title: "Aksi",
            render: (_, record) => (
                <Button danger onClick={() => hapusTransaksi(record.id)}>
                    Hapus
                </Button>
            ),
        });
    }

    return (
        <>
            <h2>Riwayat Transaksi</h2>

            <Space style={{ marginBottom: 16 }}>
                <RangePicker
                    format="DD/MM/YYYY"
                    onChange={handleFilterTanggal}
                    value={tanggalRange}
                />
                <Button onClick={() => setFilteredData(data)}>Tampilkan Semua</Button>
            </Space>

            <Table
                dataSource={filteredData}
                rowKey="id"
                columns={columns}
                pagination={{ pageSize: 5 }}
            />
        </>
    );
};

export default Transaksi;
