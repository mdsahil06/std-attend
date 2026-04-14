export interface Student {
  id: string;
  name: string;
  email: string;
  grade: string;
  createdAt: string;
}

export interface AttendanceRecord {
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent';
}

export interface AppData {
  students: Student[];
  attendance: AttendanceRecord[];
}
