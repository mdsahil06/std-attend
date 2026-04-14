import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { StudentList } from './components/StudentList';
import { AttendanceMarker } from './components/AttendanceMarker';
import { Reports } from './components/Reports';
import { Student, AttendanceRecord, AppData } from './types';
import { fetchData, saveData } from './lib/api';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState<AppData>({ students: [], attendance: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchData();
        setData(result);
      } catch (error) {
        console.error('Failed to load data:', error);
        toast.error('Failed to load data from server');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSave = async (newData: AppData) => {
    try {
      await saveData(newData);
      setData(newData);
    } catch (error) {
      console.error('Failed to save data:', error);
      toast.error('Failed to save data to server');
    }
  };

  const addStudent = (student: Omit<Student, 'id' | 'createdAt'>) => {
    const newStudent: Student = {
      ...student,
      id: `STU-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString()
    };
    const newData = {
      ...data,
      students: [...data.students, newStudent]
    };
    handleSave(newData);
  };

  const updateStudent = (id: string, updatedFields: Partial<Student>) => {
    const newData = {
      ...data,
      students: data.students.map(s => s.id === id ? { ...s, ...updatedFields } : s)
    };
    handleSave(newData);
  };

  const deleteStudent = (id: string) => {
    const newData = {
      ...data,
      students: data.students.filter(s => s.id !== id),
      attendance: data.attendance.filter(a => a.studentId !== id)
    };
    handleSave(newData);
  };

  const saveAttendance = (records: AttendanceRecord[]) => {
    if (records.length === 0) return;
    
    const date = records[0].date;
    // Remove existing records for this date and add new ones
    const filteredAttendance = data.attendance.filter(a => a.date !== date);
    const newData = {
      ...data,
      attendance: [...filteredAttendance, ...records]
    };
    handleSave(newData);
  };

  if (!isLoggedIn) {
    return (
      <>
        <Login onLogin={() => setIsLoggedIn(true)} />
        <Toaster position="top-center" />
      </>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Loading System Data...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      onLogout={() => setIsLoggedIn(false)} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
    >
      {activeTab === 'dashboard' && <Dashboard students={data.students} attendance={data.attendance} />}
      {activeTab === 'students' && (
        <StudentList 
          students={data.students} 
          onAdd={addStudent} 
          onUpdate={updateStudent} 
          onDelete={deleteStudent} 
        />
      )}
      {activeTab === 'attendance' && (
        <AttendanceMarker 
          students={data.students} 
          attendance={data.attendance} 
          onSave={saveAttendance} 
        />
      )}
      {activeTab === 'reports' && <Reports students={data.students} attendance={data.attendance} />}
      
      <Toaster position="top-right" />
    </Layout>
  );
}
