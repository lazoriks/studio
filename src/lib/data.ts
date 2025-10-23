import 'server-only'; // Ensures this code runs only on the server
import fs from 'fs';
import path from 'path';
import * as xlsx from 'xlsx';

export type TimeEntry = {
  id: number;
  picker: string;
  startDate: Date;
  finishDate: Date | null;
};

// In-memory store to simulate Excel data
let timeEntries: TimeEntry[] = [];
let nextId = 1;

const defaultPickerOptions = [
  'Project Phoenix',
  'Marketing Campaign',
  'Client Call - Acme Corp',
  'Internal Training',
  'Code Refactoring',
  'Lunch Break',
  'UI/UX Design Session',
];

// Simulate reading picker options from an Excel column
export async function getPickerOptions(filePath?: string): Promise<string[]> {
  if (filePath && fs.existsSync(filePath)) {
    try {
      const workbook = xlsx.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      // Assuming options are in the first column (A)
      const json = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
      const options = json.map(row => (row as any)[0]).filter(String);
      if (options.length > 0) {
        return options;
      }
    } catch (error) {
      console.error('Error reading Excel file:', error);
      // Fallback to default options if file is invalid
    }
  }
  return Promise.resolve(defaultPickerOptions);
}


// Simulate reading all time entries
export async function getTimeEntries(): Promise<TimeEntry[]> {
    return new Promise((resolve) => {
        setTimeout(() => {
          resolve([...timeEntries].sort((a, b) => b.startDate.getTime() - a.startDate.getTime()));
        }, 200);
      });
}

// Simulate writing a time entry to Excel
export async function trackTime(picker: string, filePath?: string): Promise<TimeEntry> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Find the most recent entry for the given picker that is still running
      const runningEntryIndex = timeEntries.findIndex(
        (entry) => entry.picker === picker && entry.finishDate === null
      );

      let updatedEntry: TimeEntry;

      if (runningEntryIndex > -1) {
        // If an entry is running, finish it.
        const runningEntry = timeEntries[runningEntryIndex];
        runningEntry.finishDate = new Date();
        updatedEntry = runningEntry;
        timeEntries[runningEntryIndex] = updatedEntry;
      } else {
        // If no entry is running for this picker, start a new one.
        const newEntry: TimeEntry = {
          id: nextId++,
          picker,
          startDate: new Date(),
          finishDate: null,
        };
        timeEntries.push(newEntry);
        updatedEntry = newEntry;
      }
      
      if (filePath) {
        try {
            const fileExists = fs.existsSync(filePath);
            let workbook: xlsx.WorkBook;
            let worksheet: xlsx.WorkSheet;
            const sheetName = 'TimeSheet';

            if (fileExists) {
                workbook = xlsx.readFile(filePath);
                worksheet = workbook.Sheets[sheetName] || xlsx.utils.aoa_to_sheet([]);
                if (!workbook.Sheets[sheetName]) {
                    xlsx.utils.book_append_sheet(workbook, worksheet, sheetName);
                }
            } else {
                // Create directory if it doesn't exist
                const dir = path.dirname(filePath);
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir, { recursive: true });
                }
                workbook = xlsx.utils.book_new();
                worksheet = xlsx.utils.aoa_to_sheet([]);
                xlsx.utils.book_append_sheet(workbook, worksheet, sheetName);
            }
            
            // This is a simplified write operation. A real app would be more robust.
            const headers = ['Task', 'Start Time', 'Finish Time', 'Duration (Hours)'];
            
            const data: any[][] = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
            if (data.length === 0) {
                 xlsx.utils.sheet_add_aoa(worksheet, [headers], { origin: 'A1' });
            }

            const newRow = [
                updatedEntry.picker, 
                updatedEntry.startDate, 
                updatedEntry.finishDate,
                updatedEntry.finishDate ? ((updatedEntry.finishDate.getTime() - updatedEntry.startDate.getTime()) / 3600000).toFixed(2) : ''
            ];

            if (updatedEntry.finishDate && runningEntryIndex > -1) {
                // Find the correct row to update in the sheet. This is tricky without unique IDs in the sheet.
                // For this simulation, we'll just append a new row representing the "finished" state.
                // A more robust solution would find and update the row.
                xlsx.utils.sheet_add_aoa(worksheet, [newRow], { origin: -1 });
            } else {
                 xlsx.utils.sheet_add_aoa(worksheet, [newRow], { origin: -1 });
            }

            xlsx.writeFile(workbook, filePath);
            
            resolve(updatedEntry);

        } catch (error) {
            console.error("Failed to write to Excel file:", error);
            reject(new Error("Failed to write to Excel file. Check path and permissions."));
        }
      } else {
        // If no file path, just update in memory
        resolve(updatedEntry);
      }
    }, 500); // Simulate write delay
  });
}
