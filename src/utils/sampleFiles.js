import { downloadFile } from './converters';

// Generate sample TXT file
export const generateSampleTXT = () => {
  const content = `Sample Text Document

This is a sample text file for testing the document converter.

You can convert this to:
- PDF format
- And other formats

Feel free to edit this content and test the conversion!

Lorem ipsum dolor sit amet, consectetur adipiscing elit.
Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`;

  const blob = new Blob([content], { type: 'text/plain' });
  downloadFile(blob, 'sample.txt');
};

// Generate sample HTML file
export const generateSampleHTML = () => {
  const content = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Sample HTML Document</title>
</head>
<body>
    <h1>Sample HTML Document</h1>
    <p>This is a sample HTML file for testing the document converter.</p>

    <h2>Features</h2>
    <ul>
        <li>Convert to PDF</li>
        <li>Convert to Markdown</li>
        <li>Convert to Plain Text</li>
    </ul>

    <h2>About</h2>
    <p><strong>Bold text</strong> and <em>italic text</em> are supported.</p>
    <p>You can also include <a href="#">links</a> and other HTML elements.</p>

    <blockquote>
        This is a sample blockquote to demonstrate HTML conversion.
    </blockquote>
</body>
</html>`;

  const blob = new Blob([content], { type: 'text/html' });
  downloadFile(blob, 'sample.html');
};

// Generate sample Markdown file
export const generateSampleMarkdown = () => {
  const content = `# Sample Markdown Document

This is a sample Markdown file for testing the document converter.

## Features

You can convert this to:
- HTML format
- PDF format
- Plain text

## Formatting Examples

**Bold text** and *italic text* are supported.

### Code Example

\`\`\`javascript
function hello() {
    console.log("Hello, World!");
}
\`\`\`

### Lists

1. First item
2. Second item
3. Third item

### Links

[Visit our website](https://example.com)

### Blockquote

> This is a sample blockquote to demonstrate Markdown conversion.

---

**Note:** Feel free to edit this content and test the conversion!`;

  const blob = new Blob([content], { type: 'text/markdown' });
  downloadFile(blob, 'sample.md');
};

// Generate sample CSV file
export const generateSampleCSV = () => {
  const content = `Name,Email,Age,City,Country
John Doe,john@example.com,30,New York,USA
Jane Smith,jane@example.com,25,London,UK
Bob Johnson,bob@example.com,35,Toronto,Canada
Alice Brown,alice@example.com,28,Sydney,Australia
Charlie Wilson,charlie@example.com,32,Berlin,Germany`;

  const blob = new Blob([content], { type: 'text/csv' });
  downloadFile(blob, 'sample.csv');
};

// Generate sample JSON file
export const generateSampleJSON = () => {
  const data = [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "age": 30,
      "city": "New York",
      "country": "USA"
    },
    {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com",
      "age": 25,
      "city": "London",
      "country": "UK"
    },
    {
      "id": 3,
      "name": "Bob Johnson",
      "email": "bob@example.com",
      "age": 35,
      "city": "Toronto",
      "country": "Canada"
    },
    {
      "id": 4,
      "name": "Alice Brown",
      "email": "alice@example.com",
      "age": 28,
      "city": "Sydney",
      "country": "Australia"
    }
  ];

  const content = JSON.stringify(data, null, 2);
  const blob = new Blob([content], { type: 'application/json' });
  downloadFile(blob, 'sample.json');
};

// Generate sample Excel file
export const generateSampleExcel = async () => {
  // We'll use the xlsx library to create a real Excel file
  const XLSX = await import('xlsx');

  const data = [
    ["Name", "Email", "Age", "City", "Country"],
    ["John Doe", "john@example.com", 30, "New York", "USA"],
    ["Jane Smith", "jane@example.com", 25, "London", "UK"],
    ["Bob Johnson", "bob@example.com", 35, "Toronto", "Canada"],
    ["Alice Brown", "alice@example.com", 28, "Sydney", "Australia"],
    ["Charlie Wilson", "charlie@example.com", 32, "Berlin", "Germany"]
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sample Data");

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  downloadFile(blob, 'sample.xlsx');
};

// Map file types to their sample generators
export const sampleFileGenerators = {
  'txt': generateSampleTXT,
  'html': generateSampleHTML,
  'md': generateSampleMarkdown,
  'csv': generateSampleCSV,
  'json': generateSampleJSON,
  'xlsx': generateSampleExcel,
  'xls': generateSampleExcel
};

// Get sample file generator for a specific file type
export const getSampleGenerator = (fileType) => {
  return sampleFileGenerators[fileType] || null;
};
