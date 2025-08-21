/* eslint-disable */
import React, { useState, useMemo } from 'react';
import { Modal, Typography, Input, Button, Divider, Card, Row, Col, message, Tabs, Upload as AntUpload } from 'antd';
import { Upload, Download, FileText, Table, UploadCloud } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Document, Paragraph, Packer, TextRun } from 'docx';
import mammoth from 'mammoth';
import '@/styles/components/BulkImportModal.css';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;

const BulkImportModal = ({ visible, onCancel, onImport }) => {
  const [inputData, setInputData] = useState('');

  // Browser compatibility check
  const checkBrowserSupport = () => {
    const issues = [];

    if (typeof XLSX === 'undefined') {
      issues.push('Excel functionality not available');
    }

    if (!window.URL || !window.URL.createObjectURL) {
      issues.push('File download not supported');
    }

    if (typeof Document === 'undefined' || typeof Packer === 'undefined') {
      issues.push('Word document generation not available');
    }

    return issues;
  };

  const parseInputData = (data) => {
    if (!data.trim()) return [];

    // Fixed separators: tab for terms, newline for cards
    const termSep = '\t';
    const cardSep = '\n';

    const lines = data
      .split(cardSep)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    return lines
      .map((line, index) => {
        const parts = line.split(termSep);
        if (parts.length >= 2) {
          return {
            id: `import-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
            term: parts[0].trim(),
            definition: parts.slice(1).join(termSep).trim(),
          };
        }
        return null;
      })
      .filter(Boolean);
  };

  // Use useMemo to automatically recalculate when inputData changes
  const previewCards = useMemo(() => parseInputData(inputData), [inputData]);

  const handleImport = () => {
    const cards = previewCards;
    if (cards.length === 0) {
      message.error('No valid data to import');
      return;
    }

    // Additional validation
    const invalidCards = cards.filter((card) => !card.term || !card.definition);
    if (invalidCards.length > 0) {
      message.error('Some cards have empty terms or definitions');
      return;
    }

    try {
      onImport(cards);
      setInputData('');
      message.success(`Successfully imported ${cards.length} cards`);
    } catch (error) {
      console.error('Error importing cards:', error);
      message.error('Error importing cards. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    setInputData(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;

      const newValue = inputData.substring(0, start) + '\t' + inputData.substring(end);
      setInputData(newValue);

      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 1;
      }, 0);
    }
  };

  const generateExcelTemplate = () => {
    try {
      // Check browser support
      if (typeof XLSX === 'undefined') {
        throw new Error('XLSX library not available');
      }

      const data = [
        ['Term', 'Definition'],
        ['Term 1', 'Definition 1'],
        ['Term 2', 'Definition 2'],
        ['Term 3', 'Definition 3'],
        ['Term 4', 'Definition 4'],
        ['Term 5', 'Definition 5'],
      ];

      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(data);

      // Set column widths for better readability
      const colWidths = [
        { wch: 20 }, // Term column
        { wch: 60 }, // Definition column
      ];
      worksheet['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Flashcards');

      // Generate Excel file with error handling
      XLSX.writeFile(workbook, 'flashcards_template.xlsx');
      message.success('Excel template downloaded successfully!');
    } catch (error) {
      console.error('Error generating Excel template:', error);
      message.error(`Error generating Excel template: ${error.message || 'Please try again.'}`);
    }
  };

  const generateWordTemplate = () => {
    try {
      // Check browser support
      if (!window.URL || !window.URL.createObjectURL) {
        throw new Error('Browser does not support file downloads');
      }

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Flashcards Template',
                    bold: true,
                    size: 28,
                  }),
                ],
                heading: 'Heading1',
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun('Instructions:'),
                  new TextRun({
                    text: '\n1. Each line represents one flashcard',
                    break: 1,
                  }),
                  new TextRun({
                    text: '\n2. Term and definition are separated by Tab',
                    break: 1,
                  }),
                  new TextRun({
                    text: '\n3. Copy all content below and paste into Quizzy',
                    break: 1,
                  }),
                ],
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Sample flashcards:',
                    bold: true,
                  }),
                ],
              }),
              new Paragraph({
                text: 'Term 1\tDefinition 1',
              }),
              new Paragraph({
                text: 'Term 2\tDefinition 2',
              }),
              new Paragraph({
                text: 'Term 3\tDefinition 3',
              }),
              new Paragraph({
                text: 'Term 4\tDefinition 4',
              }),
              new Paragraph({
                text: 'Term 5\tDefinition 5',
              }),
            ],
          },
        ],
      });

      // Generate Word document with proper cleanup
      Packer.toBlob(doc)
        .then((blob) => {
          const link = document.createElement('a');
          const url = URL.createObjectURL(blob);

          try {
            link.setAttribute('href', url);
            link.setAttribute('download', 'flashcards_template.docx');
            link.style.visibility = 'hidden';

            document.body.appendChild(link);
            link.click();

            message.success('Word template downloaded successfully!');
          } finally {
            // Always cleanup: remove element and revoke URL
            if (document.body.contains(link)) {
              document.body.removeChild(link);
            }
            URL.revokeObjectURL(url);
          }
        })
        .catch((error) => {
          console.error('Error generating Word document blob:', error);
          message.error(`Error generating Word template: ${error.message || 'Please try again.'}`);
        });
    } catch (error) {
      console.error('Error creating Word document:', error);
      message.error(`Error creating Word template: ${error.message || 'Please try again.'}`);
    }
  };

  const handleFileUpload = async (file) => {
    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      message.error('File size too large. Maximum size is 10MB.');
      return false;
    }

    // Validate file type and content
    const allowedTypes = ['.xlsx', '.xls', '.docx'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
      message.error(`File type not supported. Allowed types: ${allowedTypes.join(', ')}`);
      return false;
    }

    // Additional MIME type check for security
    const allowedMimeTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (file.type && !allowedMimeTypes.includes(file.type)) {
      message.error('Invalid file format detected. Please use genuine Excel or Word files.');
      return false;
    }

    try {
      let processedContent = '';

      if (file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls')) {
        // Handle Excel files
        if (typeof XLSX === 'undefined') {
          throw new Error('Excel processing not available');
        }

        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });

        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          throw new Error('Excel file has no sheets');
        }

        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

        if (!jsonData || jsonData.length < 2) {
          throw new Error('Excel file must have at least a header row and one data row');
        }

        processedContent = jsonData
          .slice(1) // Skip header row
          .filter((row) => row && row.length >= 2 && row[0] && row[1])
          .map((row) => `${String(row[0]).trim()}\t${String(row.slice(1).join(' ')).trim()}`)
          .join('\n');

        if (!processedContent.trim()) {
          throw new Error('No valid data found in Excel file');
        }
      } else if (file.name.toLowerCase().endsWith('.docx')) {
        // Handle Word documents using mammoth
        const buffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer: buffer });

        if (result.messages && result.messages.length > 0) {
          console.warn('Word parsing warnings:', result.messages);
        }

        const rawText = result.value;
        if (!rawText || !rawText.trim()) {
          throw new Error('Word document appears to be empty');
        }

        // Process the extracted text to find flashcard data
        const lines = rawText
          .split('\n')
          .map((line) => line.trim())
          .filter((line) => line.length > 0);

        // Filter out header/instruction lines and extract flashcard data
        const flashcardLines = lines.filter((line) => {
          // Skip common instruction words and headers
          const skipPatterns = [
            /^flashcards?\s*template/i,
            /^instructions?:/i,
            /^sample/i,
            /^term\s+definition/i,
            /^\d+\./, // numbered lists
            /^each line/i,
            /^copy all/i,
            /separated by tab/i,
            /^usage instructions/i,
            /^download/i,
            /^replace the sample/i,
          ];

          return (
            !skipPatterns.some((pattern) => pattern.test(line)) && (line.includes('\t') || /^[^\s]+.*[^\s]+$/.test(line))
          );
        });

        // Convert lines to proper format
        processedContent = flashcardLines
          .map((line) => {
            // If line already has tab, use it as is
            if (line.includes('\t')) {
              return line;
            }

            // Try to split by multiple spaces or specific patterns
            // Pattern: "Term 1 Definition 1" -> "Term 1\tDefinition 1"
            const parts = line.split(/\s{2,}/); // Split by 2+ spaces

            if (parts.length >= 2) {
              return `${parts[0].trim()}\t${parts.slice(1).join(' ').trim()}`;
            }

            // Try regex pattern for "TermX DefinitionX" format
            const match = line.match(/^(Term\s+\d+)\s+(.+)$/i) || line.match(/^([^\s]+(?:\s+[^\s]+){0,2})\s+(.{5,})$/); // Term (1-3 words) followed by longer definition

            if (match && match[1] && match[2]) {
              return `${match[1].trim()}\t${match[2].trim()}`;
            }

            return null;
          })
          .filter(Boolean)
          .join('\n');

        if (!processedContent.trim()) {
          throw new Error(
            'No valid flashcard data found in Word document. Please ensure it follows the template format with clear term-definition pairs.',
          );
        }
      }

      if (processedContent && processedContent.trim()) {
        setInputData(processedContent);
        message.success(`Successfully uploaded file!`);
      } else {
        throw new Error('File appears to be empty or in wrong format');
      }
    } catch (error) {
      console.error('Error processing file:', error);
      message.error(`Error processing ${file.name}: ${error.message || 'Please check the file format.'}`);
    }

    return false; // Prevent default upload behavior
  };

  const uploadProps = {
    accept: '.xlsx,.xls,.docx',
    beforeUpload: handleFileUpload,
    showUploadList: false,
    multiple: false,
  };

  const exampleData = `Term 1\tDefinition 1
Term 2\tDefinition 2
Term 3\tDefinition 3`;

  return (
    <Modal
      title="Bulk Import"
      open={visible}
      onCancel={onCancel}
      width={800}
      footer={[
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <Button key="cancel" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="primary" onClick={handleImport} disabled={previewCards.length === 0}>
            Import Data ({previewCards.length} cards)
          </Button>
        </div>,
      ]}
      maskClosable={false}
      closable={true}
      className="bulk-import-modal"
    >
      <Tabs defaultActiveKey="import" className="import-tabs">
        <TabPane
          tab={
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Upload size={16} />
              Import Data
            </span>
          }
          key="import"
        >
          <div className="import-section">
            <p>Paste your data here or upload Excel/Word files</p>
            <div className="upload-section">
              <AntUpload {...uploadProps}>
                <Button icon={<UploadCloud size={16} />} className="upload-file-btn">
                  Or upload a file (.xlsx, .xls, .docx)
                </Button>
              </AntUpload>
            </div>
            {/* Format Instructions */}
            <div
              className="format-instructions"
              style={{
                background: '#f0f7ff',
                border: '1px solid #d6e4ff',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '16px',
              }}
            >
              <Title level={5} style={{ margin: '0 0 8px 0', color: '#1890ff' }}>
                Data Format Requirements:
              </Title>
              <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                <div style={{ marginBottom: '8px' }}>
                  <Text strong>• Between term and definition:</Text> Use <Text code>Tab</Text> key
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <Text strong>• Between cards:</Text> Use <Text code>Enter</Text> (new line)
                </div>
                <div
                  style={{
                    marginTop: '12px',
                    padding: '8px',
                    background: '#fff',
                    borderRadius: '4px',
                    border: '1px solid #e6f7ff',
                  }}
                >
                  <Text strong>Example format:</Text>
                  <pre style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#666' }}>
                    {`Term 1[TAB]Definition 1[ENTER]
Term 2[TAB]Definition 2[ENTER]
Term 3[TAB]Definition 3`}
                  </pre>
                </div>
              </div>
            </div>
            <TextArea
              value={inputData}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={`Paste your data here...\n\nExample:\n${exampleData}`}
              rows={8}
              className="import-textarea"
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
              <strong>💡 Tip:</strong> You can press Tab key in the text area to insert tab characters
            </div>
            {previewCards.length > 0 && (
              <div className="preview-section">
                <Title level={4}>Preview {previewCards.length} cards</Title>
                <div className="preview-cards">
                  {previewCards.map((card, index) => (
                    <Card key={index} className="preview-card" size="small">
                      <div className="card-index">{index + 1}</div>
                      <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1 }} className="term-preview">
                          <Text strong>Term:</Text>
                          <div className="preview-content">{card.term}</div>
                        </div>
                        <div style={{ flex: 1 }} className="definition-preview">
                          <Text strong>Definition:</Text>
                          <div className="preview-content">{card.definition}</div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
            {inputData.trim() && previewCards.length === 0 && (
              <div className="preview-section">
                <div style={{ textAlign: 'center', color: '#ff4d4f', padding: '20px' }}>
                  <Text type="danger">Unable to parse data. Please check the format and separators.</Text>
                </div>
              </div>
            )}
          </div>
        </TabPane>

        <TabPane
          tab={
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Download size={16} />
              Templates
            </span>
          }
          key="template"
        >
          <div className="template-section">
            <Title level={4}>Download templates for bulk import</Title>
            <p>Download sample templates to easily create flashcards in bulk using Excel or Word</p>

            <Row gutter={16} className="template-options">
              <Col span={12}>
                <Card className="template-card" hoverable>
                  <div className="template-icon">
                    <Table size={32} />
                  </div>
                  <Title level={5}>Excel Template (.xlsx)</Title>
                  <p>Excel file containing 5 sample flashcards for easy bulk import.</p>
                  <Button type="primary" icon={<Download size={16} />} onClick={generateExcelTemplate} block>
                    Download Excel Template
                  </Button>
                </Card>
              </Col>

              <Col span={12}>
                <Card className="template-card" hoverable>
                  <div className="template-icon">
                    <FileText size={32} />
                  </div>
                  <Title level={5}>Word Template (.docx)</Title>
                  <p>Word document containing 5 sample flashcards for easy bulk import.</p>
                  <Button type="primary" icon={<Download size={16} />} onClick={generateWordTemplate} block>
                    Download Word Template
                  </Button>
                </Card>
              </Col>
            </Row>

            <Divider />

            <div className="template-instructions">
              <Title level={5}>Usage Instructions:</Title>
              <ol>
                <li>Download the Excel or Word template</li>
                <li>Open the file in Excel or Word</li>
                <li>Replace the sample content with your own flashcards</li>
                <li>Save the file and upload using the "Upload file" button or copy-paste the content</li>
                <li>Preview and import the data into your study set</li>
              </ol>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  );
};

export default BulkImportModal;
