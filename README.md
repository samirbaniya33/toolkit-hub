# Document Converter

A powerful, privacy-focused document conversion web application built with React. Convert your documents instantly in your browser - no server uploads required!

## Features

- **100% Client-Side** - All conversions happen in your browser. Your files never leave your device.
- **Privacy First** - No data collection, no tracking, completely secure.
- **Lightning Fast** - Instant conversions with zero server delays.
- **Free Forever** - No limits, no accounts, no hidden fees.
- **Multiple Formats** - Supports a wide range of document and data formats.

## Supported Conversions

### Text & Documents
- TXT → PDF
- HTML → PDF
- HTML → Markdown
- HTML → TXT
- Markdown → HTML
- Markdown → PDF
- Markdown → TXT

### Data & Spreadsheets
- CSV ↔ JSON
- CSV ↔ Excel (XLSX)
- CSV → PDF
- Excel ↔ CSV
- Excel ↔ JSON
- Excel → PDF
- JSON → PDF

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **jsPDF** - PDF generation
- **Marked** - Markdown parsing
- **Turndown** - HTML to Markdown conversion
- **PapaParse** - CSV parsing
- **SheetJS (xlsx)** - Excel file handling

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Clone the repository or navigate to the project folder:
```bash
cd conversionproject
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit: `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## How to Use

1. **Select a File** - Click on the upload area and choose your file
2. **Choose Conversion Type** - Select the output format from the dropdown
3. **Convert** - Click the "Convert & Download" button
4. **Download** - Your converted file will automatically download

## Deployment

This app can be deployed to any static hosting service:

- **Vercel** (Recommended)
  ```bash
  npm install -g vercel
  vercel
  ```

- **Netlify**
  - Drag and drop the `dist` folder to Netlify

- **GitHub Pages**
  - Push the `dist` folder to the `gh-pages` branch

Internet Speed Test uses the same-origin `/api/internet-speed` endpoint. The Vercel project serves it as a function, and Vite provides it during local development and preview. Static hosts need to serve that endpoint to enable the test.

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## License

MIT License - feel free to use this project for any purpose.

## Security

All file processing happens locally in your browser using JavaScript. No files are ever uploaded to any server, ensuring complete privacy and security.
