'use server';

import { revalidatePath } from 'next/cache';
import { getPickerOptions as getOptions, trackTime as track, getTimeEntries as getEntries } from '@/lib/data';
import type { TimeEntry } from '@/lib/data';

export async function getPickerOptions(filePath?: string): Promise<string[]> {
  return await getOptions(filePath);
}

export async function handleTrackTime(picker: string, filePath?: string): Promise<TimeEntry> {
  if (!picker) {
    throw new Error('Picker value cannot be empty.');
  }
  const result = await track(picker, filePath);
  revalidatePath('/'); // This will tell Next.js to re-render the page to show new data
  return result;
}

export async function getTimeEntries(): Promise<TimeEntry[]> {
    return await getEntries();
}
