import 'server-only'; // Ensures this code runs only on the server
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

// Simulate reading all time entries
export async function getTimeEntries(): Promise<TimeEntry[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...timeEntries].sort((a, b) => b.startDate.getTime() - a.startDate.getTime()));
    }, 200);
  });
}

// Simulate writing a time entry to memory
export async function trackTime(picker: string): Promise<TimeEntry> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const runningEntryIndex = timeEntries.findIndex(
        (entry) => entry.picker === picker && entry.finishDate === null
      );

      let updatedEntry: TimeEntry;

      if (runningEntryIndex > -1) {
        const runningEntry = timeEntries[runningEntryIndex];
        runningEntry.finishDate = new Date();
        updatedEntry = runningEntry;
        timeEntries[runningEntryIndex] = updatedEntry;
      } else {
        const newEntry: TimeEntry = {
          id: nextId++,
          picker,
          startDate: new Date(),
          finishDate: null,
        };
        timeEntries.push(newEntry);
        updatedEntry = newEntry;
      }
      
      resolve(updatedEntry);
    }, 500); // Simulate delay
  });
}

// Generate an Excel file buffer from in-memory data
export async function getExcelFileBuffer(): Promise<Buffer> {
    const workbook = xlsx.utils.book_new();
    const sheetName = 'TimeSheet';
    
    const headers = ['Task', 'Start Time', 'Finish Time', 'Duration (Hours)'];
    
    const data = timeEntries.map(entry => {
        const duration = entry.finishDate 
            ? ((entry.finishDate.getTime() - entry.startDate.getTime()) / 3600000).toFixed(2)
            : '';
        return [
            entry.picker,
            entry.startDate,
            entry.finishDate,
            duration
        ];
    });

    const worksheetData = [headers, ...data];
    const worksheet = xlsx.utils.aoa_to_sheet(worksheetData);
    
    // Auto-fit columns
    const cols = Object.keys(worksheet).reduce((acc: any, key) => {
        if (key.startsWith('!')) return acc;
        const col = key.replace(/[0-9]/g, '');
        const value = worksheet[key].v;
        const width = value ? String(value).length + 2 : 10;
        if (!acc[col] || acc[col] < width) {
            acc[col] = width;
        }
        return acc;
    }, {});

    worksheet['!cols'] = Object.keys(cols).map(key => ({ wch: cols[key] }));


    xlsx.utils.book_append_sheet(workbook, worksheet, sheetName);

    // xlsx.write returns a Uint8Array, we need to convert to a buffer for Node.js
    const buffer = xlsx.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    return buffer as Buffer;
}
