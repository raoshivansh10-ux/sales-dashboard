# 📊 SalesViz — Sales & Revenue Analysis Dashboard

A premium, interactive dashboard to analyze sales and revenue data with real-time KPI tracking, interactive charts, and data import capabilities.

![Dashboard Preview](https://img.shields.io/badge/Status-Live-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

- **KPI Cards** — Total Revenue, Sales, Orders, and Avg. Order Value with animated counters and sparkline charts
- **Interactive Charts** — Revenue Trend (line/bar/area), Sales by Category (donut), Top Products (horizontal bar), Sales by Region (bar/radar/polar area)
- **Filters & Slicers** — Date range filtering, search, status filters, and sortable columns
- **Data Import** — Drag & drop support for CSV, Excel (.xlsx), and JSON files
- **Data Export** — One-click CSV export
- **Dark/Light Mode** — Smooth theme toggling with persistent preference
- **Responsive Design** — Works on desktop, tablet, and mobile

## 🚀 Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/sales-dashboard.git
   cd sales-dashboard
   ```

2. Serve locally (any static server works):
   ```bash
   npx serve .
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
sales-dashboard/
├── index.html          # Main HTML structure
├── index.css           # Design system & styles
├── app.js              # Application logic
├── .agents/            # UIpro design skills
│   └── skills/         # Design system data
├── .gitignore
└── README.md
```

## 🛠 Tech Stack

- **HTML5 / CSS3 / Vanilla JavaScript**
- **Chart.js** — Data visualization
- **SheetJS (XLSX)** — Excel file parsing
- **UIpro Design System** — Professional design intelligence

## 📥 Importing Data

Navigate to the **Import Data** tab and:
- Drag & drop a CSV, Excel, or JSON file
- Or click **Browse Files** to select one
- Preview the data, then click **Apply Data** to update the dashboard

### Supported Formats
| Format | Extension |
|--------|-----------|
| CSV    | `.csv`    |
| Excel  | `.xlsx`, `.xls` |
| JSON   | `.json`   |

## 📄 License

MIT License — feel free to use and modify.
