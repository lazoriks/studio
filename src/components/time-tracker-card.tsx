'use client';

import { useState, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Timer, Loader2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { handleTrackTime, exportToExcel } from '@/app/actions';
import type { TimeEntry } from '@/lib/data';

export function TimeTrackerCard({ initialEntries }: { initialEntries: TimeEntry[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isExporting, startExportTransition] = useTransition();
  const { toast } = useToast();
  
  const [value, setValue] = useState('');

  const isTracking = useMemo(() => {
    if (!value) return false;
    return initialEntries.some(e => e.picker === value && e.finishDate === null);
  }, [value, initialEntries]);

  const handleTrack = () => {
    if (!value) {
      toast({
        title: 'Error',
        description: 'Please enter a name or task to track.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      try {
        const result = await handleTrackTime(value);
        router.refresh(); 
        
        if (result.finishDate === null) {
            toast({
                title: 'Time tracking started',
                description: `Started tracking "${result.picker}".`,
            });
        } else {
            toast({
                title: 'Time tracking stopped',
                description: `Stopped tracking "${result.picker}".`,
            });
        }
        setValue('');
      } catch (error) {
        toast({
          title: 'An error occurred',
          description: error instanceof Error ? error.message : 'Something went wrong.',
          variant: 'destructive',
        });
      }
    });
  };

  const handleExport = () => {
    startExportTransition(async () => {
        try {
            const { fileName, fileContents } = await exportToExcel();
            const link = document.createElement('a');
            link.href = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${fileContents}`;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast({
                title: 'Export successful',
                description: `${fileName} has been downloaded.`,
            });
        } catch (error) {
            toast({
              title: 'Export failed',
              description: error instanceof Error ? error.message : 'Could not generate the Excel file.',
              variant: 'destructive',
            });
        }
    });
  }

  return (
    <Card className="w-full max-w-md shadow-2xl bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M21.25 12H18.75"/><path d="M18.75 12C18.75 8.27208 15.7279 5.25 12 5.25"/><path d="M12 2.25V4.75"/><path d="M12 4.75C8.27208 4.75 5.25 7.77208 5.25 11.5"/><path d="M2.75 11.5H5.25"/><path d="M5.25 11.5C5.25 15.2279 8.27208 18.25 12 18.25"/><path d="M12 21.75V19.25"/><path d="M12 19.25C15.7279 19.25 18.75 16.2279 18.75 12.5"/><path d="M15 9.75L12 12.75L10.5 11.25"/></svg>
          Time Tracker
        </CardTitle>
        <CardDescription>Enter a name/task and press the button to start or stop tracking time.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input 
          placeholder="Enter your name or task..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <Button
          onClick={handleTrack}
          disabled={isPending || !value}
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300 transform active:scale-95"
          size="lg"
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
              <Timer className="mr-2 h-4 w-4" />
          )}
          {isTracking ? 'Stop Tracking' : 'Start Tracking'}
        </Button>
      </CardContent>
      <CardFooter className="flex justify-end items-center">
        <Button variant="outline" size="sm" onClick={handleExport} disabled={isExporting || initialEntries.length === 0}>
            {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Export to Excel
        </Button>
      </CardFooter>
    </Card>
  );
}
