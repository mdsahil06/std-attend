import { useState } from 'react';
import { Student, AttendanceRecord } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, FileText, Calendar as CalendarIcon } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ReportsProps {
  students: Student[];
  attendance: AttendanceRecord[];
}

export function Reports({ students, attendance }: ReportsProps) {
  const [reportType, setReportType] = useState<'daily' | 'monthly'>('daily');
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (reportType === 'daily') {
      csvContent += "Student ID,Name,Grade,Status,Date\n";
      students.forEach(s => {
        const record = attendance.find(a => a.studentId === s.id && a.date === selectedDate);
        csvContent += `${s.id},${s.name},${s.grade},${record?.status || 'N/A'},${selectedDate}\n`;
      });
    } else {
      csvContent += "Student ID,Name,Grade,Present Days,Absent Days,Attendance %\n";
      const monthStart = startOfMonth(new Date(selectedMonth));
      const monthEnd = endOfMonth(monthStart);
      const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
      
      students.forEach(s => {
        const studentAttendance = attendance.filter(a => 
          a.studentId === s.id && 
          new Date(a.date) >= monthStart && 
          new Date(a.date) <= monthEnd
        );
        const present = studentAttendance.filter(a => a.status === 'present').length;
        const absent = studentAttendance.filter(a => a.status === 'absent').length;
        const percentage = studentAttendance.length > 0 ? Math.round((present / studentAttendance.length) * 100) : 0;
        csvContent += `${s.id},${s.name},${s.grade},${present},${absent},${percentage}%\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_report_${reportType}_${reportType === 'daily' ? selectedDate : selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderDailyReport = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-xs">
          <label className="text-xs font-medium text-slate-500 mb-1 block">Select Date</label>
          <input 
            type="date" 
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
          />
        </div>
      </div>
      
      <Table>
        <TableHeader className="bg-slate-50">
          <TableRow>
            <TableHead>Student Name</TableHead>
            <TableHead>Grade</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map(s => {
            const record = attendance.find(a => a.studentId === s.id && a.date === selectedDate);
            return (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell>{s.grade}</TableCell>
                <TableCell>
                  {record ? (
                    <span className={record.status === 'present' ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                      {record.status.toUpperCase()}
                    </span>
                  ) : (
                    <span className="text-slate-400 italic text-xs">Not Marked</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );

  const renderMonthlyReport = () => {
    const monthStart = startOfMonth(new Date(selectedMonth));
    const monthEnd = endOfMonth(monthStart);
    
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-xs">
            <label className="text-xs font-medium text-slate-500 mb-1 block">Select Month</label>
            <input 
              type="month" 
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            />
          </div>
        </div>

        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Student Name</TableHead>
              <TableHead className="text-center">Present</TableHead>
              <TableHead className="text-center">Absent</TableHead>
              <TableHead className="text-center">Percentage</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map(s => {
              const studentAttendance = attendance.filter(a => 
                a.studentId === s.id && 
                new Date(a.date) >= monthStart && 
                new Date(a.date) <= monthEnd
              );
              const present = studentAttendance.filter(a => a.status === 'present').length;
              const absent = studentAttendance.filter(a => a.status === 'absent').length;
              const percentage = studentAttendance.length > 0 ? Math.round((present / studentAttendance.length) * 100) : 0;
              
              return (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell className="text-center text-green-600">{present}</TableCell>
                  <TableCell className="text-center text-red-600">{absent}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full" style={{width: `${percentage}%`}} />
                      </div>
                      <span className="text-xs font-bold">{percentage}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Attendance Reports</h2>
          <p className="text-slate-500 text-sm">Analyze and export attendance data</p>
        </div>

        <Button onClick={exportToCSV} variant="outline" className="gap-2">
          <Download size={18} />
          Export CSV
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Button 
              variant={reportType === 'daily' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setReportType('daily')}
              className="gap-2"
            >
              <CalendarIcon size={16} />
              Daily Report
            </Button>
            <Button 
              variant={reportType === 'monthly' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setReportType('monthly')}
              className="gap-2"
            >
              <FileText size={16} />
              Monthly Summary
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {reportType === 'daily' ? renderDailyReport() : renderMonthlyReport()}
        </CardContent>
      </Card>
    </div>
  );
}
