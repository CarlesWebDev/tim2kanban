import type { Task, TaskPriority, TaskStatus } from "@/types/kanban";

const statusLabel: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Done",
};

const priorityLabel: Record<TaskPriority, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
};

function getDateStamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getShortId(id: string) {
  return `TSK-${id.slice(0, 6).toUpperCase()}`;
}

function formatExportDueDate(dueDate?: string | null) {
  if (!dueDate) return "-";
  return dueDate.replace("T", " ");
}

export async function exportTasksToPdf(tasks: Task[]) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const exportedAt = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  doc.setFontSize(16);
  doc.setTextColor(31, 29, 26);
  doc.text("Laporan Papan Tugas — Next Kanban", 14, 16);

  doc.setFontSize(9.5);
  doc.setTextColor(94, 89, 82);
  doc.text(
    `Diekspor: ${exportedAt}  ·  Total: ${tasks.length} tugas (${doneCount} selesai)`,
    14,
    22,
  );

  autoTable(doc, {
    startY: 28,
    head: [
      [
        "Kode",
        "Judul",
        "Status",
        "Prioritas",
        "Penanggung Jawab",
        "Tenggat",
        "Inovasi",
      ],
    ],
    body: tasks.map((task) => [
      getShortId(task.id),
      task.title,
      statusLabel[task.status],
      priorityLabel[task.priority],
      task.assignee || "-",
      formatExportDueDate(task.dueDate),
      task.isInnovation ? "Ya" : "-",
    ]),
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [31, 29, 26],
      lineColor: [226, 224, 219],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [28, 27, 25],
      textColor: [250, 249, 247],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 247, 244],
    },
    columnStyles: {
      0: { cellWidth: 26 },
      1: { cellWidth: 78 },
      2: { cellWidth: 28 },
      3: { cellWidth: 24 },
      4: { cellWidth: 44 },
      5: { cellWidth: 28 },
      6: { cellWidth: 20 },
    },
  });

  doc.save(`next-kanban-${getDateStamp()}.pdf`);
}

export async function exportTasksToExcel(tasks: Task[]) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Kanban Tasks");

  sheet.columns = [
    { header: "Kode", key: "code", width: 14 },
    { header: "Judul", key: "title", width: 34 },
    { header: "Deskripsi", key: "description", width: 42 },
    { header: "Status", key: "status", width: 16 },
    { header: "Prioritas", key: "priority", width: 14 },
    { header: "Penanggung Jawab", key: "assignee", width: 22 },
    { header: "Tenggat", key: "dueDate", width: 14 },
    { header: "Inovasi", key: "innovation", width: 12 },
    { header: "Dibuat", key: "createdAt", width: 16 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1C1B19" },
  };

  for (const task of tasks) {
    sheet.addRow({
      code: getShortId(task.id),
      title: task.title,
      description: task.description ?? "",
      status: statusLabel[task.status],
      priority: priorityLabel[task.priority],
      assignee: task.assignee || "-",
      dueDate: formatExportDueDate(task.dueDate),
      innovation: task.isInnovation ? "Ya" : "Tidak",
      createdAt: new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(task.createdAt),
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `next-kanban-${getDateStamp()}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}
