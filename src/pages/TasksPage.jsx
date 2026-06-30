import { useState, useEffect, useCallback } from "react";
import { Navbar } from "../components/Navbar";
import { TaskCard } from "../components/TaskCard";
import { TaskForm } from "../components/TaskForm";
import { taskService } from "../services/task.service";
import { useRealTimeTasks } from "../hooks/useRealTimeTasks";
import { useNotif } from "../contexts/NotifContext";

export function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [filter, setFilter] = useState("ALL");
    const { addToast } = useNotif();

    // ── REAL-TIME: teruskan filter agar listener tahu filter aktif ──
    useRealTimeTasks(setTasks, filter);

    // Fetch semua task
    const fetchTasks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = filter !== "ALL" ? { status: filter } : {};
            const res = await taskService.getAll(params);
            setTasks(res.data);
        } catch (err) {
            setError(err.response?.data?.error?.message || "Gagal memuat task");
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => { fetchTasks(); }, [fetchTasks]);

    // CREATE — tambahkan ke list lokal agar langsung muncul
    // Socket.IO akan emit task:created ke user lain
    const handleCreate = async (formData) => {
        try {
            const newTask = await taskService.create(formData);
            // Tambahkan ke list hanya jika sesuai filter aktif
            if (filter === "ALL" || newTask.status === filter) {
                setTasks(prev => {
                    const exists = prev.some(t => t.id === newTask.id);
                    return exists ? prev : [newTask, ...prev];
                });
            }
            setShowForm(false);
        } catch (err) {
            addToast({
                type: "ERROR",
                title: "Gagal Membuat Task",
                message: err.response?.data?.error?.message || "Terjadi kesalahan.",
            });
        }
    };

    // EDIT — buka form dengan data task yang ada
    const handleEditClick = (task) => {
        setEditTarget(task);
        setShowForm(true);
    };

    // UPDATE — update state lokal langsung (reliable), socket event untuk user lain
    const handleUpdate = async (formData) => {
        try {
            const updated = await taskService.update(editTarget.id, formData);
            // Update state lokal langsung
            setTasks(prev => {
                if (filter !== "ALL" && updated.status !== filter) {
                    return prev.filter(t => t.id !== updated.id);
                }
                return prev.map(t => t.id === updated.id ? updated : t);
            });
            setShowForm(false);
            setEditTarget(null);
        } catch (err) {
            addToast({
                type: "ERROR",
                title: "Gagal Memperbarui Task",
                message: err.response?.data?.error?.message || "Terjadi kesalahan.",
            });
        }
    };

    // DELETE — hapus dari state lokal langsung (reliable)
    const handleDelete = async (id) => {
        if (!window.confirm("Yakin ingin menghapus task ini?")) return;
        try {
            // Hapus dari state lokal DULU agar UI responsif
            setTasks(prev => prev.filter(t => t.id !== id));
            // Lalu kirim ke server (socket akan emit ke user lain)
            await taskService.remove(id);
        } catch (err) {
            // Jika gagal, kembalikan task ke list dengan fetch ulang
            await fetchTasks();
            addToast({
                type: "ERROR",
                title: "Gagal Menghapus Task",
                message: err.response?.data?.error?.message || "Terjadi kesalahan.",
            });
        }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditTarget(null);
    };

    return (
        <div>
            <Navbar />
            <main className="main-content">
                <div className="page-header">
                    <h1>Daftar Task</h1>
                    <button className="btn-primary" onClick={() =>
                        setShowForm(true)}>
                        + Task Baru
                    </button>
                </div>

                {/* Filter Status */}
                <div className="filter-bar">
                    {["ALL", "TODO", "IN_PROGRESS", "DONE"].map(s => (
                        <button
                            key={s}
                            className={`filter-btn ${filter === s ? "active" : ""}`}
                            onClick={() => setFilter(s)}
                        >
                            {s === "ALL" ? "Semua" : s === "TODO" ? "Belum Dimulai"
                                : s === "IN_PROGRESS" ? "Sedang Dikerjakan" : "Selesai"}
                        </button>
                    ))}
                </div>
                {/* Konten */}
                {loading && <p className="state-msg">Memuat task...</p>}
                {error && <p className="state-msg error">{error}</p>}
                {!loading && !error && tasks.length === 0 && (
                    <p className="state-msg">Belum ada task.</p>
                )}
                <div className="task-grid">
                    {tasks.map(task => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onEdit={handleEditClick}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
                {/* Modal Form */}
                {showForm && (
                    <TaskForm
                        onSubmit={editTarget ? handleUpdate : handleCreate}
                        onCancel={handleCloseForm}
                        initialData={editTarget}
                    />
                )}
            </main>
        </div>
    );
}