import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Parses uploaded file (CSV, Excel, JSON) into array of objects with metadata
 */
export async function parseUploadedFile(file) {
  const fileExtension = file.name.split('.').pop().toLowerCase();
  
  if (['csv', 'tsv', 'txt'].includes(fileExtension)) {
    return parseCSVFile(file);
  } else if (['xlsx', 'xls'].includes(fileExtension)) {
    return parseExcelFile(file);
  } else if (fileExtension === 'json') {
    return parseJSONFile(file);
  } else {
    throw new Error(`Unsupported file extension: .${fileExtension}. Please upload a CSV, Excel (.xlsx/.xls), or JSON file.`);
  }
}

function parseCSVFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      dynamicTyping: true,
      complete: (results) => {
        if (results.errors && results.errors.length > 0 && (!results.data || results.data.length === 0)) {
          reject(new Error(`CSV parsing error: ${results.errors[0].message}`));
          return;
        }
        
        resolve({
          fileName: file.name,
          fileSize: formatBytes(file.size),
          fileType: 'CSV',
          sheets: ['Default'],
          currentSheet: 'Default',
          data: results.data,
          columns: extractColumns(results.data),
          rowCount: results.data.length
        });
      },
      error: (error) => reject(error)
    });
  });
}

function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        
        const sheetNames = workbook.SheetNames;
        if (sheetNames.length === 0) {
          throw new Error('Excel workbook contains no sheets.');
        }

        const firstSheetName = sheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: null });

        // Store workbook reference for sheet switching if needed
        const sheetDataMap = {};
        sheetNames.forEach(sheet => {
          sheetDataMap[sheet] = XLSX.utils.sheet_to_json(workbook.Sheets[sheet], { defval: null });
        });

        resolve({
          fileName: file.name,
          fileSize: formatBytes(file.size),
          fileType: 'Excel',
          sheets: sheetNames,
          currentSheet: firstSheetName,
          sheetDataMap,
          data: jsonData,
          columns: extractColumns(jsonData),
          rowCount: jsonData.length
        });
      } catch (err) {
        reject(new Error(`Failed to parse Excel file: ${err.message}`));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}

function parseJSONFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        let parsed = JSON.parse(e.target.result);
        if (!Array.isArray(parsed)) {
          if (typeof parsed === 'object' && parsed !== null) {
            // Find first array key if wrapped in object (e.g. { "data": [...] })
            const arrayKey = Object.keys(parsed).find(k => Array.isArray(parsed[k]));
            if (arrayKey) {
              parsed = parsed[arrayKey];
            } else {
              parsed = [parsed];
            }
          } else {
            throw new Error('JSON file must contain an array of objects.');
          }
        }

        resolve({
          fileName: file.name,
          fileSize: formatBytes(file.size),
          fileType: 'JSON',
          sheets: ['Default'],
          currentSheet: 'Default',
          data: parsed,
          columns: extractColumns(parsed),
          rowCount: parsed.length
        });
      } catch (err) {
        reject(new Error(`Invalid JSON file format: ${err.message}`));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
}

export function extractColumns(data) {
  if (!data || data.length === 0) return [];
  
  const colSet = new Set();
  data.forEach(row => {
    if (row && typeof row === 'object') {
      Object.keys(row).forEach(col => colSet.add(col));
    }
  });

  return Array.from(colSet);
}

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
