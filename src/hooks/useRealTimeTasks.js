import { useEffect } from "react";
import { useSocket } from "../contexts/SocketContext";
import { useNotif } from "../contexts/NotifContext";

/**
 * Hook ini mendaftarkan listener Socket.IO untuk event task real-time.
 * @param {Function} setTasks - setter state tasks di TasksPage
 * @param {string} filter - filter status aktif ("ALL" | "TODO" | "IN_PROGRESS" | "DONE")
 * @param {Function} fetchTasks - fungsi untuk re-fetch dari server
 */
export function useRealTimeTasks(setTasks, filter, fetchTasks) {
    const { socket } = useSocket();
    const { addToast } = useNotif();

    useEffect(() => {
        if (!socket) return;

        // ── task:created ─────────────────────────────────────
        // Event ini diterima SEMUA user (room tasks:global)
        // Kita tambahkan ke list HANYA jika sesuai filter aktif
        const onTaskCreated = ({ task }) => {
            setTasks(prev => {
                // Hindari duplikat (task yang dibuat user sendiri sudah di-set optimistik)
                const exists = prev.some(t => t.id === task.id);
                if (exists) return prev;
                // Jika filter aktif & task statusnya tidak cocok, abaikan tampilan list
                if (filter !== "ALL" && task.status !== filter) return prev;
                return [task, ...prev];
            });
        };

        // ── task:updated ─────────────────────────────────────
        // State diupdate untuk semua user; toast dikirim via 'notification' personal
        const onTaskUpdated = ({ task }) => {
            setTasks(prev => {
                // Jika task ini ada di list & statusnya masih sesuai filter → update
                // Jika statusnya berubah dan tidak cocok filter → hapus dari list
                if (filter !== "ALL" && task.status !== filter) {
                    return prev.filter(t => t.id !== task.id);
                }
                // Update atau tambahkan jika belum ada
                const exists = prev.some(t => t.id === task.id);
                if (exists) return prev.map(t => t.id === task.id ? task : t);
                return [task, ...prev];
            });
        };


        // ── task:deleted ─────────────────────────────────────
        const onTaskDeleted = ({ taskId }) => {
            setTasks(prev => prev.filter(t => t.id !== taskId));
        };

        // ── notification (personal) ───────────────────────────
        // Diterima hanya oleh user yang terhubung di room user:${userId}
        const onNotification = (notif) => {
            addToast(notif);
        };

        socket.on("task:created", onTaskCreated);
        socket.on("task:updated", onTaskUpdated);
        socket.on("task:deleted", onTaskDeleted);
        socket.on("notification", onNotification);

        return () => {
            socket.off("task:created", onTaskCreated);
            socket.off("task:updated", onTaskUpdated);
            socket.off("task:deleted", onTaskDeleted);
            socket.off("notification", onNotification);
        };
    }, [socket, setTasks, addToast, filter]);
}