import { useForm } from "react-hook-form";
import { useEffect } from "react";

/**
 * Konversi nilai dueDate dari API (ISO 8601, misal "2026-07-15T00:00:00.000Z")
 * ke format yang dibutuhkan <input type="date"> yaitu "YYYY-MM-DD".
 * Jika nilainya sudah dalam format yang benar atau kosong, dikembalikan apa adanya.
 */
function toDateInputValue(value) {
    if (!value) return "";
    // Ambil 10 karakter pertama dari ISO string → "YYYY-MM-DD"
    return String(value).slice(0, 10);
}

function normalizeInitialData(data) {
    if (!data) return data;
    return {
        ...data,
        dueDate: toDateInputValue(data.dueDate),
    };
}

export function TaskForm({ onSubmit, onCancel, initialData = null }) {
    const isEdit = !!initialData;
    const normalizedInitial = normalizeInitialData(initialData);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({
        defaultValues: normalizedInitial || {
            title: "",
            description: "",
            status: "TODO",
            priority: "MEDIUM",
            dueDate: "",
        },
    });

    // Isi ulang form ketika initialData berubah (saat ganti task yang diedit)
    useEffect(() => {
        if (initialData) reset(normalizeInitialData(initialData));
    }, [initialData, reset]);
    return (
        <div className="modal-overlay">
            <div className="modal-card">
                <h2>{isEdit ? "Edit Task" : "Buat Task Baru"}</h2>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-group">
                        <label>Judul *</label>
                        <input {...register("title", {
                            required: "Judul wajib diisi"
                        })} />
                        {errors.title && <span
                            className="error">{errors.title.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Deskripsi</label>
                        <textarea rows={3} {...register("description")} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Status</label>
                            <select {...register("status")}>
                                <option value="TODO">Belum Dimulai</option>
                                <option value="IN_PROGRESS">Sedang Dikerjakan</option>
                                <option value="DONE">Selesai</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Prioritas</label>
                            <select {...register("priority")}>
                                <option value="LOW">Rendah</option>
                                <option value="MEDIUM">Sedang</option>
                                <option value="HIGH">Tinggi</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Tenggat Waktu</label>
                        <input type="date" {...register("dueDate")} />
                    </div>
                    <div className="form-actions">
                        <button type="button" onClick={onCancel} className="btn-
secondary">
                            Batal
                        </button>
                        <button type="submit" className="btn-primary"
                            disabled={isSubmitting}>
                            {isSubmitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan"
                                : "Buat Task"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}