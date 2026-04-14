import { useState } from 'react';
import { Student, AttendanceRecord } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar as CalendarIcon, Check, X, Save } from 'lucide-react';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface AttendanceMarkerProps {
  students: Student[];
  attendance: AttendanceRecord[];
  onSave: (records: AttendanceRecord[]) => void;
}

export function AttendanceMarker({ students, attendance, onSave }: AttendanceMarkerProps) {
  const [date, setDate] = useState<Date>(new Date());
  const dateStr = format(date, 'yyyy-MM-dd');
  
  // Local state for current date's attendance
  const [currentAttendance, setCurrentAttendance] = useState<Record<string, 'present' | 'absent'>>(() => {
    const existing = attendance.filter(a => a.date === dateStr);
    const initial: Record<string, 'present' | 'absent'> = {};
    existing.forEach(a => initial[a.studentId] = a.status);
    return initial;
  });

  // Update local state when date changes
  const handleDateChange = (newDate: Date | undefined) => {
    if (!newDate) return;
    setDate(newDate);
    const newDateStr = format(newDate, 'yyyy-MM-dd');
    const existing = attendance.filter(a => a.date === newDateStr);
    const initial: Record<string, 'present' | 'absent'> = {};
    existing.forEach(a => initial[a.studentId] = a.status);
    setCurrentAttendance(initial);
  };

  const toggleStatus = (studentId: string, status: 'present' | 'absent') => {
    setCurrentAttendance(prev => ({
      ...prev,
      [studentId]: prev[studentId] === status ? undefined as any : status
    }));
  };

  const handleSave = () => {
    const records: AttendanceRecord[] = Object.entries(currentAttendance)
      .filter(([_, status]) => status !== undefined)
      .map(([studentId, status]) => ({
        studentId,
        date: dateStr,
        status: status as 'present' | 'absent'
      }));
    
    onSave(records);
    toast.success(`Attendance saved for ${format(date, 'PPP')}`);
  };

  const markAll = (status: 'present' | 'absent') => {
    const next: Record<string, 'present' | 'absent'> = {};
    students.forEach(s => next[s.id] = status);
    setCurrentAttendance(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Mark Attendance</h2>
          <p className="text-slate-500 text-sm">Record daily attendance for students</p>
        </div>

        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger render={<Button variant="outline" className={cn("w-[240px] justify-start text-left font-normal", !date && "text-muted-foreground")} />}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, "PPP") : <span>Pick a date</span>}
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar mode="single" selected={date} onSelect={handleDateChange} initialFocus />
            </PopoverContent>
          </Popover>
          
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 gap-2">
            <Save size={18} />
            Save All
          </Button>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b border-slate-100 py-4 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">
            Student List ({students.length})
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => markAll('present')} className="text-xs h-8">Mark All Present</Button>
            <Button variant="outline" size="sm" onClick={() => markAll('absent')} className="text-xs h-8">Mark All Absent</Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => {
                const status = currentAttendance[student.id];
                return (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{student.grade}</TableCell>
                    <TableCell>
                      <div className="flex justify-center gap-4">
                        <button
                          onClick={() => toggleStatus(student.id, 'present')}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
                            status === 'present' 
                              ? "bg-green-100 text-green-700 ring-1 ring-green-600" 
                              : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                          )}
                        >
                          <Check size={16} />
                          Present
                        </button>
                        <button
                          onClick={() => toggleStatus(student.id, 'absent')}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
                            status === 'absent' 
                              ? "bg-red-100 text-red-700 ring-1 ring-red-600" 
                              : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                          )}
                        >
                          <X size={16} />
                          Absent
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
