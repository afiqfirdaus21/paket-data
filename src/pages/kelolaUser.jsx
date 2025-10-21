import React, { useEffect, useState } from "react";
import { Table, Button, Popconfirm, message } from "antd";
import api from "../../api/api";

const KelolaUser = () => {
    const [users, setUsers] = useState([]);

    const loadUsers = async () => {
        const res = await api.get("/users?role=customer");
        setUsers(res.data);
    };

    const handleDelete = async (id) => {
        await api.delete(`/users/${id}`);
        message.success("User berhasil dihapus!");
        loadUsers();
    };

    useEffect(() => {
        loadUsers();
    }, []);

    return (
        <div>
            <h2>Kelola Customer</h2>
            <Table
                dataSource={users}
                columns={[
                    { title: "Nama", dataIndex: "nama", key: "nama" },
                    { title: "Email", dataIndex: "email", key: "email" },
                    {
                        title: "Aksi",
                        key: "aksi",
                        render: (_, record) => (
                            <Popconfirm
                                title="Hapus user ini?"
                                onConfirm={() => handleDelete(record.id)}
                                okText="Ya"
                                cancelText="Batal"
                            >
                                <Button danger>Hapus</Button>
                            </Popconfirm>
                        ),
                    },
                ]}
                rowKey="id"
            />
        </div>
    );
};

export default KelolaUser;
