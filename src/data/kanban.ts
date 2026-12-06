import type {
  AlertType,
  Column,
  PreviewColumn,
  TaskPriority,
  TourStepMeta,
} from "../types/kanban";

export const WIP_LIMIT = 3;

export const columns: Column[] = [
  { id: "backlog", title: "Backlog" },
  { id: "todo", title: "To Do" },
  { id: "in-progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

export const priorityMeta: Record<
  TaskPriority,
  { label: string; dotClass: string }
> = {
  low: { label: "Rendah", dotClass: "bg-emerald-500" },
  medium: { label: "Sedang", dotClass: "bg-amber-500" },
  high: { label: "Tinggi", dotClass: "bg-rose-500" },
};

export const alertCopy: Record<
  Exclude<AlertType, "none">,
  { title: string; description: string; isError?: boolean }
> = {
  add: {
    title: "Task ditambahkan",
    description: "Task baru sudah masuk ke papan.",
  },
  update: {
    title: "Task diperbarui",
    description: "Perubahan task sudah disimpan.",
  },
  delete: {
    title: "Task dihapus",
    description: "Task sudah dihapus dari papan.",
  },
  move: {
    title: "Status diperbarui",
    description: "Task dipindahkan ke kolom baru.",
  },
  archive: {
    title: "Task diarsipkan",
    description: "Task dipindahkan ke Riwayat.",
  },
  restore: {
    title: "Task dipulihkan",
    description: "Task dikembalikan ke papan utama.",
  },
  failed: {
    title: "Gagal memperbarui papan",
    description: "Perubahan belum tersimpan. Coba lagi sebentar lagi.",
    isError: true,
  },
};

export const tourStepsMeta: TourStepMeta[] = [
  {
    target: "progress-bar",
    title: "1. Progress Bar Tugas",
    description:
      "Menampilkan rasio tugas yang sudah selesai (hijau) dan yang sedang dikerjakan (terracotta).",
    tip: "Angka diperbarui otomatis setiap kali kartu dipindahkan antar kolom.",
  },
  {
    target: "search-box",
    title: "2. Pencarian Cepat",
    description:
      "Cari kartu berdasarkan judul, deskripsi, atau nama penanggung jawab.",
    tip: "Pintasan keyboard: tekan / untuk langsung mengetik, dan Esc untuk mengosongkan.",
  },
  {
    target: "priority-filter",
    title: "3. Filter Prioritas",
    description:
      "Saring kartu berdasarkan tingkat urgensi: Tinggi, Sedang, atau Rendah.",
    tip: "Kartu berprioritas Tinggi ditandai garis merah tipis di sisi kirinya.",
  },
  {
    target: "focus-filter",
    title: "4. Fokus Hari Ini",
    description:
      "Filter 1-klik untuk menyembunyikan tugas santai atau yang sudah selesai.",
    tip: "Hanya menampilkan tugas Prioritas Tinggi, Urgent, atau tenggat hari ini/terlambat.",
  },
  {
    target: "history-btn",
    title: "5. Riwayat & Arsip Tugas",
    description:
      "Lihat daftar tugas Done yang sudah diarsipkan agar papan utama tetap rapi.",
    tip: "Klik ikon arsip di kartu Done atau header kolom Done untuk memindahkannya ke sini.",
  },
  {
    target: "export-menu",
    title: "6. Ekspor & Ringkasan",
    description:
      "Salin ringkasan progres ke clipboard, unduh laporan PDF, atau ekspor Excel (.xlsx).",
    tip: "Praktis untuk laporan standup tim maupun lampiran tugas.",
  },
  {
    target: "new-task",
    title: "7. Tambah Task Baru",
    description:
      "Klik di sini atau tekan N di keyboard untuk membuat kartu baru.",
    tip: "Lengkapi Penanggung Jawab, Tenggat (tanggal & jam), dan opsi Tandai Urgent.",
  },
  {
    target: "col-backlog",
    title: "8. Kolom Backlog",
    description:
      "Tempat menampung semua ide fitur, catatan, dan rencana tugas yang belum dijadwalkan.",
    tip: "Pindahkan ke To Do saat tugas sudah siap dikerjakan pada periode ini.",
  },
  {
    target: "col-todo",
    title: "9. Kolom To Do",
    description:
      "Daftar tugas prioritas yang sudah siap dikerjakan dalam waktu dekat.",
    tip: "Seret kartu ke In Progress saat kamu mulai mengerjakannya.",
  },
  {
    target: "col-in-progress",
    title: "10. Kolom In Progress (WIP Limit)",
    description:
      "Tugas yang sedang dikerjakan saat ini. Dibatasi maksimal 3 tugas (WIP Limit).",
    tip: "Jika muncul 3/3 (WIP penuh), selesaikan dulu tugas aktif sebelum menarik yang baru.",
  },
  {
    target: "col-done",
    title: "11. Kolom Done",
    description:
      "Semua tugas yang sudah selesai dikerjakan dan otomatis menambah persentase progres.",
    tip: "Kartu di kolom ini tidak lagi ditandai terlambat meski melewati tenggat.",
  },
  {
    target: "theme-toggle",
    title: "12. Mode Terang & Gelap",
    description:
      "Ganti tampilan antara mode terang dan mode gelap sesuai kenyamanan matamu.",
    tip: "Preferensi tema tersimpan otomatis di browser.",
  },
  {
    target: "profile-btn",
    title: "13. Profil Akun & Keluar",
    description:
      "Klik namamu untuk melihat info akun (nama, email, tanggal bergabung) atau keluar.",
    tip: "Gunakan ikon tanda tanya (?) di sebelahnya kapan saja untuk mengulang tur ini.",
  },
];

export const previewColumns: PreviewColumn[] = [
  {
    id: "todo",
    title: "To Do",
    tasks: [
      {
        id: "TSK-4F19A2",
        date: "Hari ini",
        title: "Rapikan validasi skema form tugas",
        priority: "medium",
      },
      {
        id: "TSK-7B20D4",
        date: "Kemarin",
        title: "Tambah ekspor ringkasan mingguan",
        priority: "low",
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    tasks: [
      {
        id: "TSK-8C31B0",
        date: "Hari ini",
        title: "Integrasi sinkronisasi status real-time",
        priority: "high",
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    tasks: [
      {
        id: "TSK-1A94E6",
        date: "2h lalu",
        title: "Dukungan mode gelap dan token warna",
        priority: "medium",
      },
      {
        id: "TSK-3D08F1",
        date: "3h lalu",
        title: "Pintasan keyboard untuk pencarian cepat",
        priority: "low",
      },
    ],
  },
];
