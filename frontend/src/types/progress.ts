// Types for Progress Management System

export interface InterviewRecord {
  id: string;
  regId: string;
  name: string;
  mockNo: number;
  date: string;
  expertName: string;
  interviewType: 'HR' | 'Technical' | 'Mock';
  technicalMarks: number;
  codingMarks: number;
  totalMarks: number;
}

export interface AssignmentRecord {
  id: string;
  regId: string;
  name: string;
  assignmentNo: number;
  completed: boolean;
}

export interface CodingContestRecord {
  id: string;
  regId: string;
  name: string;
  contestNo: number;
  date: string;
  status: 'Passed' | 'Attempted' | 'Failed';
  score: number;
}

export interface PlacementRecord {
  id: string;
  regId: string;
  name: string;
  mockAvg: number;
  assignmentGrade: string;
  codingAvg: number;
  finalScore: number;
  status: 'Placed' | 'In Progress' | 'Not Placed';
}

export interface StudentProfile {
  regId: string;
  name: string;
  interviews: InterviewRecord[];
  assignments: AssignmentRecord[];
  contests: CodingContestRecord[];
  placement: PlacementRecord | null;
}

export interface AdminCredentials {
  username: string;
  password: string;
}
