'use client';

import { useState, useTransition, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, ChevronsUpDown, Settings, Timer, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast';
import { handleTrackTime } from '@/app/actions';
import { cn } from '@/lib/utils';
import type { TimeEntry } from '@/lib/data';

export function TimeTrackerCard({ pickerOptions, initialEntries }: { pickerOptions: string[], initialEntries: TimeEntry[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [isConfigOpen, setConfigOpen] = useState(false);
  
  // Use filePath from URL search params as the source of truth
  const configPath = searchParams.get('filePath') || 'C:\\Users\\Documents\\TimeSheet.xlsx';
  const [tempPath, setTempPath] = useState(configPath);

  const isTracking = useMemo(() => {
    if (!value) return false;
    return initialEntries.some(e => e.picker === value && e.finishDate === null);
  }, [value, initialEntries]);

  const handleTrack = () => {
    if (!value) {
      toast({
        title: 'Error',
        description: 'Please select a task to track.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      try {
        const result = await handleTrackTime(value, configPath);
        // After tracking, refresh the page to get latest data including picker options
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
      } catch (error) {
        toast({
          title: 'An error occurred',
          description: error instanceof Error ? error.message : 'Something went wrong.',
          variant: 'destructive',
        });
      }
    });
  };

  const handleSaveConfig = () => {
    setConfigOpen(false);
    toast({
        title: 'Configuration Saved',
        description: `File path updated. Refreshing options...`,
    });
    // Update the URL and refresh the page to reload data
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.set('filePath', tempPath);
    router.push(`?${newSearchParams.toString()}`);
  }

  return (
    <>
      <Card className="w-full max-w-md shadow-2xl bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M21.25 12H18.75"/><path d="M18.75 12C18.75 8.27208 15.7279 5.25 12 5.25"/><path d="M12 2.25V4.75"/><path d="M12 4.75C8.27208 4.75 5.25 7.77208 5.25 11.5"/><path d="M2.75 11.5H5.25"/><path d="M5.25 11.5C5.25 15.2279 8.27208 18.25 12 18.25"/><path d="M12 21.75V19.25"/><path d="M12 19.25C15.7279 19.25 18.75 16.2279 18.75 12.5"/><path d="M15 9.75L12 12.75L10.5 11.25"/></svg>
            Excel Time Tracker
          </CardTitle>
          <CardDescription>Select a task and start tracking your time.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between"
              >
                <span className="truncate">
                    {value
                    ? pickerOptions.find((option) => option.toLowerCase() === value.toLowerCase())
                    : 'Select a task...'}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
              <Command>
                <CommandInput placeholder="Search tasks..." />
                <CommandList>
                    <CommandEmpty>No task found.</CommandEmpty>
                    <CommandGroup>
                    {pickerOptions.map((option) => (
                        <CommandItem
                        key={option}
                        value={option}
                        onSelect={(currentValue) => {
                            const selectedValue = pickerOptions.find(o => o.toLowerCase() === currentValue);
                            setValue(selectedValue && selectedValue.toLowerCase() === value.toLowerCase() ? '' : selectedValue || '');
                            setOpen(false);
                        }}
                        >
                        <Check
                            className={cn(
                            'mr-2 h-4 w-4',
                            value.toLowerCase() === option.toLowerCase() ? 'opacity-100' : 'opacity-0'
                            )}
                        />
                        {option}
                        </CommandItem>
                    ))}
                    </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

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
        <CardFooter className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground truncate max-w-[200px]" title={configPath}>File: {configPath.split('\\').pop()?.split('/').pop()}</p>
          <Button variant="ghost" size="sm" onClick={() => setConfigOpen(true)}>
            <Settings className="mr-2 h-4 w-4" />
            Config
          </Button>
        </CardFooter>
      </Card>
      
      <Dialog open={isConfigOpen} onOpenChange={setConfigOpen}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
            <DialogTitle>Configuration</DialogTitle>
            <DialogDescription>
                Set the absolute path to your Excel file. The first column will be used for picker options.
            </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="path" className="text-right">
                        File Path
                    </Label>
                    <Input id="path" value={tempPath} onChange={(e) => setTempPath(e.target.value)} className="col-span-3" />
                </div>
            </div>
            <DialogFooter>
            <Button onClick={handleSaveConfig}>Save and Refresh</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
