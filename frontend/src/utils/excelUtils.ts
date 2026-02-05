import * as XLSX from 'xlsx';
import {
  InterviewRecord,
  AssignmentRecord,
  CodingContestRecord,
  PlacementRecord
} from '@/types/progress';

// Export to Excel
export function exportToExcel<T extends object>(data: T[], filename: string, sheetName: string = 'Sheet1') {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

// Generic import function
async function readExcelFile(file: File): Promise<Record<string, unknown>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        resolve(jsonData as Record<string, unknown>[]);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// Column mapping utilities
function findColumn(row: Record<string, unknown>, possibleNames: string[]): unknown {
  for (const name of possibleNames) {
    const key = Object.keys(row).find(k => k.toLowerCase().replace(/[_\s]/g, '') === name.toLowerCase().replace(/[_\s]/g, ''));
    if (key && row[key] !== undefined) {
      return row[key];
    }
  }
  return undefined;
}

// Import Interview Records
export async function importInterviewsFromExcel(file: File): Promise<InterviewRecord[]> {
  const data = await readExcelFile(file);
  
  return data.map((row) => ({
    id: '',
    regId: String(findColumn(row, ['regId', 'reg_id', 'registrationId', 'registration_id', 'id']) || ''),
    name: String(findColumn(row, ['name', 'studentName', 'student_name']) || ''),
    mockNo: Number(findColumn(row, ['mockNo', 'mock_no', 'mockNumber', 'mock_number']) || 0),
    date: String(findColumn(row, ['date', 'interviewDate', 'interview_date']) || ''),
    expertName: String(findColumn(row, ['expertName', 'expert_name', 'expert', 'interviewer']) || ''),
    interviewType: (String(findColumn(row, ['interviewType', 'interview_type', 'type']) || 'Mock') as 'HR' | 'Technical' | 'Mock'),
    technicalMarks: Number(findColumn(row, ['technicalMarks', 'technical_marks', 'technical']) || 0),
    codingMarks: Number(findColumn(row, ['codingMarks', 'coding_marks', 'coding']) || 0),
    totalMarks: Number(findColumn(row, ['totalMarks', 'total_marks', 'total']) || 0)
  }));
}

// Import Assignment Records
export async function importAssignmentsFromExcel(file: File): Promise<AssignmentRecord[]> {
  const data = await readExcelFile(file);
  
  return data.map((row) => ({
    id: '',
    regId: String(findColumn(row, ['regId', 'reg_id', 'registrationId', 'registration_id', 'id']) || ''),
    name: String(findColumn(row, ['name', 'studentName', 'student_name']) || ''),
    assignmentNo: Number(findColumn(row, ['assignmentNo', 'assignment_no', 'assignmentNumber', 'assignment_number']) || 0),
    completed: Boolean(findColumn(row, ['completed', 'isCompleted', 'is_completed', 'done']) || false)
  }));
}

// Import Contest Records
export async function importContestsFromExcel(file: File): Promise<CodingContestRecord[]> {
  const data = await readExcelFile(file);
  
  return data.map((row) => {
    const statusValue = String(findColumn(row, ['status']) || 'Attempted');
    let status: 'Passed' | 'Attempted' | 'Failed' = 'Attempted';
    if (statusValue.toLowerCase().includes('pass')) status = 'Passed';
    else if (statusValue.toLowerCase().includes('fail')) status = 'Failed';
    
    return {
      id: '',
      regId: String(findColumn(row, ['regId', 'reg_id', 'registrationId', 'registration_id', 'id']) || ''),
      name: String(findColumn(row, ['name', 'studentName', 'student_name']) || ''),
      contestNo: Number(findColumn(row, ['contestNo', 'contest_no', 'contestNumber', 'contest_number']) || 0),
      date: String(findColumn(row, ['date', 'contestDate', 'contest_date']) || ''),
      status,
      score: Number(findColumn(row, ['score', 'marks', 'points']) || 0)
    };
  });
}

// Import Placement Records
export async function importPlacementsFromExcel(file: File): Promise<PlacementRecord[]> {
  const data = await readExcelFile(file);
  
  return data.map((row) => {
    const statusValue = String(findColumn(row, ['status', 'placementStatus', 'placement_status']) || 'Not Placed');
    let status: 'Placed' | 'In Progress' | 'Not Placed' = 'Not Placed';
    if (statusValue.toLowerCase().includes('placed') && !statusValue.toLowerCase().includes('not')) status = 'Placed';
    else if (statusValue.toLowerCase().includes('progress')) status = 'In Progress';
    
    return {
      id: '',
      regId: String(findColumn(row, ['regId', 'reg_id', 'registrationId', 'registration_id', 'id']) || ''),
      name: String(findColumn(row, ['name', 'studentName', 'student_name']) || ''),
      mockAvg: Number(findColumn(row, ['mockAvg', 'mock_avg', 'mockAverage', 'mock_average']) || 0),
      assignmentGrade: String(findColumn(row, ['assignmentGrade', 'assignment_grade', 'grade']) || ''),
      codingAvg: Number(findColumn(row, ['codingAvg', 'coding_avg', 'codingAverage', 'coding_average']) || 0),
      finalScore: Number(findColumn(row, ['finalScore', 'final_score', 'final']) || 0),
      status
    };
  });
}
