import 'server-only'; // Ensures this code runs only on the server

export type TimeEntry = {
  id: number;
  picker: string;
  startDate: Date;
  finishDate: Date | null;
};

// In-memory store to simulate Excel data
let timeEntries: TimeEntry[] = [];
let nextId = 1;

const pickerOptions = [
  'Project Phoenix',
  'Marketing Campaign',
  'Client Call - Acme Corp',
  'Internal Training',
  'Code Refactoring',
  'Lunch Break',
  'UI/UX Design Session',
];

// Simulate reading picker options from an Excel column
export async function getPickerOptions(): Promise<string[]> {
  // In a real scenario, this would involve reading an Excel file.
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(pickerOptions);
    }, 200); // Simulate network delay
  });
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
export async function trackTime(picker: string): Promise<TimeEntry> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Find the most recent entry for the given picker that is still running
      const runningEntry = timeEntries.find(
        (entry) => entry.picker === picker && entry.finishDate === null
      );

      let updatedEntry: TimeEntry;

      if (runningEntry) {
        // If an entry is running, finish it.
        runningEntry.finishDate = new Date();
        updatedEntry = runningEntry;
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
      
      resolve(updatedEntry);
    }, 500); // Simulate write delay
  });
}
