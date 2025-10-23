import { getPickerOptions, getTimeEntries } from '@/app/actions';
import { TimeTrackerCard } from '@/components/time-tracker-card';
import type { TimeEntry } from '@/lib/data';

export default async function Home() {
  // Fetch initial data on the server
  const pickerOptions = await getPickerOptions();
  const initialEntries: TimeEntry[] = await getTimeEntries();

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <TimeTrackerCard pickerOptions={pickerOptions} initialEntries={initialEntries} />
    </main>
  );
}
