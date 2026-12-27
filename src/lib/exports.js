const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`

export function exportCsv(rows, columns, filename = "attendance-report") {
  const csv = [columns.map((column) => escapeCsv(column.label)).join(","), ...rows.map((row) => columns.map((column) => escapeCsv(typeof column.value === "function" ? column.value(row) : row[column.value])).join(","))].join("\r\n")
  const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${filename}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export async function exportPdf(rows, columns, filename = "attendance-report") {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")])
  const doc = new jsPDF({ orientation: columns.length > 5 ? "landscape" : "portrait" })
  doc.setFontSize(16)
  doc.text(filename.replaceAll("-", " "), 14, 16)
  autoTable(doc, {
    startY: 23,
    head: [columns.map((column) => column.label)],
    body: rows.map((row) => columns.map((column) => String(typeof column.value === "function" ? column.value(row) : row[column.value] ?? ""))),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [37, 55, 88] },
  })
  doc.save(`${filename}.pdf`)
}
