"""Rebuild the fictional three-month PDF and its expected financial totals."""
from collections import defaultdict
from datetime import date
from pathlib import Path
import json

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / "frontend/public/fixtures/synthetic-bank-statement.pdf"
EXPECTED = ROOT / "fixtures/synthetic-bank-statement.expected.json"

TRANSACTIONS = [
    ("2026-09-01", "Salary - Demo Employers Ltd", 85000, 0),
    ("2026-09-03", "Monthly rent", 0, 25000),
    ("2026-09-07", "Groceries", 0, 6500),
    ("2026-09-10", "Transport", 0, 3200),
    ("2026-09-14", "Electricity and water", 0, 2800),
    ("2026-09-21", "Mobile transfer - household", 0, 4500),
    ("2026-09-28", "Restaurant and personal spending", 0, 4200),
    ("2026-09-30", "Monthly account fee", 0, 200),
    ("2026-10-01", "Salary - Demo Employers Ltd", 85000, 0),
    ("2026-10-03", "Monthly rent", 0, 25000),
    ("2026-10-08", "Groceries", 0, 7200),
    ("2026-10-12", "Transport", 0, 3500),
    ("2026-10-16", "Electricity and water", 0, 3100),
    ("2026-10-20", "Incoming transfer - Demo Sender", 120000, 0),
    ("2026-10-23", "Mobile transfer - household", 0, 5000),
    ("2026-10-28", "Personal spending", 0, 4300),
    ("2026-10-31", "Monthly account fee", 0, 200),
    ("2026-11-02", "Salary - Demo Employers Ltd", 85000, 0),
    ("2026-11-03", "Monthly rent", 0, 25000),
    ("2026-11-07", "Groceries", 0, 6800),
    ("2026-11-11", "Transport", 0, 3600),
    ("2026-11-15", "Electricity and water", 0, 3000),
    ("2026-11-18", "Insurance premium", 0, 5500),
    ("2026-11-23", "Mobile transfer - household", 0, 4300),
    ("2026-11-28", "Personal spending", 0, 4100),
    ("2026-11-30", "Monthly account fee", 0, 200),
]

opening = 45000
balance = opening
months = defaultdict(list)
rows = []
for day, description, credit, debit in TRANSACTIONS:
    balance += credit - debit
    row = {"date": day, "description": description, "creditKes": credit,
           "debitKes": debit, "balanceKes": balance}
    months[day[:7]].append(row)
    rows.append(row)

summary = {
    "fictional": True,
    "currency": "KES",
    "accountHolder": "Demo Customer",
    "accountReference": "DEMO-KE-0001",
    "statementStart": "2026-09-01",
    "statementEnd": "2026-11-30",
    "openingBalanceKes": opening,
    "totalCreditsKes": sum(row["creditKes"] for row in rows),
    "totalDebitsKes": sum(row["debitKes"] for row in rows),
    "closingBalanceKes": balance,
    "salaryTotalKes": 255000,
    "largeDeposit": {"date": "2026-10-20", "amountKes": 120000},
    "transactions": rows,
}
assert opening + summary["totalCreditsKes"] - summary["totalDebitsKes"] == balance
EXPECTED.parent.mkdir(parents=True, exist_ok=True)
EXPECTED.write_text(json.dumps(summary, indent=2) + "\n")

navy = colors.HexColor("#10294B")
slate = colors.HexColor("#4B5869")
teal = colors.HexColor("#145B54")
line = colors.HexColor("#D9DFE3")
paper = colors.HexColor("#F4F7F8")
red = colors.HexColor("#BD1730")
width, height = A4
left, right = 39, width - 39
PDF.parent.mkdir(parents=True, exist_ok=True)
pdf = canvas.Canvas(str(PDF), pagesize=A4, pageCompression=1, invariant=1)
pdf.setTitle("Synthetic bank statement - Demo Customer")
pdf.setAuthor("Visa Advise Me - synthetic fixture")


def text(x, y, value, size=10, font="Helvetica", color=navy):
    pdf.setFont(font, size)
    pdf.setFillColor(color)
    pdf.drawString(x, y, value)


def right_text(x, y, value, size=10, font="Helvetica", color=navy):
    pdf.setFont(font, size)
    pdf.setFillColor(color)
    pdf.drawRightString(x, y, value)


def money(value):
    return f"{value:,.2f}"


previous = opening
for page, (month, transactions) in enumerate(months.items(), 1):
    month_name = date.fromisoformat(month + "-01").strftime("%B %Y")
    credits = sum(row["creditKes"] for row in transactions)
    debits = sum(row["debitKes"] for row in transactions)
    closing = transactions[-1]["balanceKes"]

    pdf.setFillColor(teal)
    pdf.rect(0, height - 14, width, 14, fill=1, stroke=0)
    text(left, height - 52, "ACACIA DEMO BANK", 19, "Helvetica-Bold", teal)
    text(left, height - 69, "FICTIONAL KENYAN BANK - TRAINING SAMPLE", 9, "Helvetica-Bold", red)
    right_text(right, height - 51, "SYNTHETIC DOCUMENT", 10, "Helvetica-Bold", red)
    right_text(right, height - 69, "NOT VALID AS FINANCIAL EVIDENCE", 8, color=slate)
    text(left, height - 112, "Current account statement", 21, "Helvetica-Bold")
    text(left, height - 133, month_name, 12, color=slate)
    pdf.setStrokeColor(line)
    pdf.line(left, height - 148, right, height - 148)
    text(left, height - 168, "ACCOUNT HOLDER", 8, "Helvetica-Bold", slate)
    text(left, height - 183, "Demo Customer", 11, "Helvetica-Bold")
    text(228, height - 168, "ACCOUNT REFERENCE", 8, "Helvetica-Bold", slate)
    text(228, height - 183, "DEMO-KE-0001", 11)
    right_text(right, height - 168, "CURRENCY", 8, "Helvetica-Bold", slate)
    right_text(right, height - 183, "KES", 11)

    box_y = height - 254
    pdf.setFillColor(paper)
    pdf.roundRect(left, box_y, right - left, 51, 5, fill=1, stroke=0)
    labels = ["OPENING BALANCE", "TOTAL CREDITS", "TOTAL DEBITS", "CLOSING BALANCE"]
    amounts = [previous, credits, debits, closing]
    for n, (label, amount) in enumerate(zip(labels, amounts)):
        x = left + 12 + n * (right - left) / 4
        text(x, box_y + 32, label, 7.5, "Helvetica-Bold", slate)
        text(x, box_y + 13, money(amount), 12, "Helvetica-Bold")

    y = height - 287
    text(left, y, "Transaction details", 12, "Helvetica-Bold")
    table_top = y - 14
    pdf.setFillColor(teal)
    pdf.rect(left, table_top - 24, right - left, 24, fill=1, stroke=0)
    text(left + 7, table_top - 16, "DATE", 8, "Helvetica-Bold", colors.white)
    text(111, table_top - 16, "DESCRIPTION", 8, "Helvetica-Bold", colors.white)
    right_text(365, table_top - 16, "DEBIT", 8, "Helvetica-Bold", colors.white)
    right_text(454, table_top - 16, "CREDIT", 8, "Helvetica-Bold", colors.white)
    right_text(right - 7, table_top - 16, "BALANCE", 8, "Helvetica-Bold", colors.white)

    y = table_top - 24
    for index, row in enumerate(transactions):
        if index % 2 == 0:
            pdf.setFillColor(paper)
            pdf.rect(left, y - 27, right - left, 27, fill=1, stroke=0)
        text(left + 7, y - 17, row["date"], 9)
        text(111, y - 17, row["description"], 9)
        right_text(365, y - 17, money(row["debitKes"]) if row["debitKes"] else "-", 9)
        right_text(454, y - 17, money(row["creditKes"]) if row["creditKes"] else "-", 9)
        right_text(right - 7, y - 17, money(row["balanceKes"]), 9)
        y -= 27

    pdf.setStrokeColor(line)
    pdf.line(left, y, right, y)
    text(left, y - 19, "End of period balance", 10, "Helvetica-Bold")
    right_text(right - 7, y - 19, money(closing), 10, "Helvetica-Bold")
    if page == len(months):
        text(left, y - 59, "Three-month statement totals (KES)", 12, "Helvetica-Bold")
        text(left, y - 78, f"Opening: {money(opening)}    Credits: {money(summary['totalCreditsKes'])}", 9)
        text(left, y - 94, f"Debits: {money(summary['totalDebitsKes'])}    Closing: {money(balance)}", 9)

    pdf.setStrokeColor(line)
    pdf.line(left, 73, right, 73)
    text(left, 55, "This statement contains entirely invented transactions and account details.", 8, color=slate)
    text(left, 41, "For local software testing only. It is not issued by a real financial institution.", 8, color=slate)
    right_text(right, 41, f"Page {page} of {len(months)}", 8, color=slate)
    previous = closing
    pdf.showPage()

pdf.save()
print(f"Created {PDF.name}: {len(rows)} transactions, closing balance KES {money(balance)}")
