'use server';

import { revalidatePath } from 'next/cache';
import { trackTime as track, getTimeEntries as getEntries, getExcelFileBuffer } from '@/lib/data';
import type { TimeEntry } from '@/lib/data';

export async function handleTrackTime(picker: string): Promise<TimeEntry> {
  if (!picker) {
    throw new Error('Picker value cannot be empty.');
  }
  const result = await track(picker);
  revalidatePath('/'); // This will tell Next.js to re-render the page to show new data
  return result;
}

export async function getTimeEntries(): Promise<TimeEntry[]> {
    return await getEntries();
}

export async function exportToExcel(): Promise<{fileName: string, fileContents: string}> {
    const buffer = await getExcelFileBuffer();
    const fileContents = buffer.toString('base64');
    const fileName = `TimeSheet_${new Date().toISOString().split('T')[0]}.xlsx`;
    return { fileName, fileContents };
}
