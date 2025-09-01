export class PDFExportService {
  static async exportTransactionsToPDF(
    transactions: any[],
    accounts: any[],
    userProfile: any,
    dateRange: { start: string; end: string },
  ): Promise<void> {
    // Dynamic import to avoid SSR issues
    const jsPDF = (await import("jspdf")).default
    const autoTable = (await import("jspdf-autotable")).default

    const doc = new jsPDF()

    // Neobrutalist color scheme
    const colors = {
      primary: [0, 168, 107], // Green
      secondary: [255, 193, 7], // Yellow
      danger: [239, 68, 68], // Red
      dark: [0, 0, 0], // Black
      light: [255, 255, 255], // White
      gray: [107, 114, 128], // Gray
    }

    // Header with Neobrutalist style
    doc.setFillColor(...colors.primary)
    doc.rect(0, 0, 210, 40, "F")

    // Black border for header
    doc.setDrawColor(...colors.dark)
    doc.setLineWidth(3)
    doc.rect(0, 0, 210, 40)

    // Title
    doc.setTextColor(...colors.light)
    doc.setFontSize(24)
    doc.setFont("helvetica", "bold")
    doc.text("BRANKAS FINANCIAL REPORT", 15, 25)

    // User info
    doc.setFontSize(12)
    doc.text(`${userProfile?.full_name || "User"}`, 15, 32)

    // Date range box
    doc.setFillColor(...colors.secondary)
    doc.rect(140, 5, 65, 30, "F")
    doc.setDrawColor(...colors.dark)
    doc.setLineWidth(2)
    doc.rect(140, 5, 65, 30)

    doc.setTextColor(...colors.dark)
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.text("PERIOD:", 145, 15)
    doc.setFont("helvetica", "normal")
    doc.text(new Date(dateRange.start).toLocaleDateString("id-ID"), 145, 22)
    doc.text("to", 145, 27)
    doc.text(new Date(dateRange.end).toLocaleDateString("id-ID"), 145, 32)

    // Summary cards with Neobrutalist style
    let yPos = 50
    const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + Math.abs(t.amount), 0)
    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0)

    // Income card
    doc.setFillColor(...colors.secondary)
    doc.rect(15, yPos, 60, 25, "F")
    doc.setDrawColor(...colors.dark)
    doc.setLineWidth(2)
    doc.rect(15, yPos, 60, 25)

    doc.setTextColor(...colors.dark)
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.text("TOTAL INCOME", 18, yPos + 8)
    doc.setFontSize(12)
    doc.text(this.formatCurrency(totalIncome), 18, yPos + 18)

    // Expense card
    doc.setFillColor(255, 182, 193) // Light red
    doc.rect(80, yPos, 60, 25, "F")
    doc.rect(80, yPos, 60, 25)

    doc.text("TOTAL EXPENSE", 83, yPos + 8)
    doc.text(this.formatCurrency(totalExpense), 83, yPos + 18)

    // Balance card
    doc.setFillColor(173, 216, 230) // Light blue
    doc.rect(145, yPos, 60, 25, "F")
    doc.rect(145, yPos, 60, 25)

    doc.text("CURRENT BALANCE", 148, yPos + 8)
    doc.text(this.formatCurrency(totalBalance), 148, yPos + 18)

    yPos += 35

    // Transactions table with Neobrutalist styling
    const tableData = transactions.map((t) => [
      new Date(t.date).toLocaleDateString("id-ID"),
      t.description,
      t.category,
      t.subcategory || "-",
      accounts.find((acc) => acc.name === t.accountId)?.name || t.accountId,
      this.formatCurrency(Math.abs(t.amount)),
      t.type === "income" ? "IN" : t.type === "expense" ? "OUT" : "TRANSFER",
    ])

    autoTable(doc, {
      head: [["Date", "Description", "Category", "Sub-Category", "Account", "Amount", "Type"]],
      body: tableData,
      startY: yPos,
      theme: "plain",
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: colors.dark,
        lineWidth: 1,
        textColor: colors.dark,
      },
      headStyles: {
        fillColor: colors.primary,
        textColor: colors.light,
        fontStyle: "bold",
        lineWidth: 2,
      },
      alternateRowStyles: {
        fillColor: [248, 249, 250], // Very light gray
      },
      columnStyles: {
        5: { halign: "right" }, // Amount column
        6: { halign: "center" }, // Type column
      },
      didDrawCell: (data) => {
        // Add thick borders for Neobrutalist effect
        if (data.section === "head") {
          doc.setDrawColor(...colors.dark)
          doc.setLineWidth(2)
        }
      },
    })

    // Footer with Neobrutalist style
    const pageHeight = doc.internal.pageSize.height
    doc.setFillColor(...colors.dark)
    doc.rect(0, pageHeight - 20, 210, 20, "F")

    doc.setTextColor(...colors.light)
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.text("BRANKAS - Personal Finance Manager", 15, pageHeight - 10)
    doc.text(`Generated: ${new Date().toLocaleDateString("id-ID")}`, 15, pageHeight - 5)

    // Save the PDF
    const fileName = `brankas_report_${dateRange.start}_to_${dateRange.end}.pdf`
    doc.save(fileName)
  }

  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }
}
