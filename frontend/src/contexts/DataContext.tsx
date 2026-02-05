import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  InterviewRecord,
  AssignmentRecord,
  CodingContestRecord,
  PlacementRecord,
  StudentProfile
} from '@/types/progress';

interface DataContextType {
  interviews: InterviewRecord[];
  assignments: AssignmentRecord[];
  contests: CodingContestRecord[];
  placements: PlacementRecord[];
  
  // Interview CRUD
  addInterview: (record: Omit<InterviewRecord, 'id'>) => void;
  updateInterview: (id: string, record: Partial<InterviewRecord>) => void;
  deleteInterview: (id: string) => void;
  importInterviews: (records: InterviewRecord[]) => void;
  
  // Assignment CRUD
  addAssignment: (record: Omit<AssignmentRecord, 'id'>) => void;
  updateAssignment: (id: string, record: Partial<AssignmentRecord>) => void;
  deleteAssignment: (id: string) => void;
  importAssignments: (records: AssignmentRecord[]) => void;
  
  // Contest CRUD
  addContest: (record: Omit<CodingContestRecord, 'id'>) => void;
  updateContest: (id: string, record: Partial<CodingContestRecord>) => void;
  deleteContest: (id: string) => void;
  importContests: (records: CodingContestRecord[]) => void;
  
  // Placement CRUD
  addPlacement: (record: Omit<PlacementRecord, 'id'>) => void;
  updatePlacement: (id: string, record: Partial<PlacementRecord>) => void;
  deletePlacement: (id: string) => void;
  importPlacements: (records: PlacementRecord[]) => void;
  
  // Search
  getStudentProfile: (regId: string) => StudentProfile | null;
  getAllStudentIds: () => string[];
  
  // Data management
  clearAllData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  interviews: 'pms_interviews',
  assignments: 'pms_assignments',
  contests: 'pms_contests',
  placements: 'pms_placements'
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [interviews, setInterviews] = useState<InterviewRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [contests, setContests] = useState<CodingContestRecord[]>([]);
  const [placements, setPlacements] = useState<PlacementRecord[]>([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const loadData = <T,>(key: string): T[] => {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    };

    setInterviews(loadData<InterviewRecord>(STORAGE_KEYS.interviews));
    setAssignments(loadData<AssignmentRecord>(STORAGE_KEYS.assignments));
    setContests(loadData<CodingContestRecord>(STORAGE_KEYS.contests));
    setPlacements(loadData<PlacementRecord>(STORAGE_KEYS.placements));
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.interviews, JSON.stringify(interviews));
  }, [interviews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.assignments, JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.contests, JSON.stringify(contests));
  }, [contests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.placements, JSON.stringify(placements));
  }, [placements]);

  // Interview CRUD
  const addInterview = (record: Omit<InterviewRecord, 'id'>) => {
    setInterviews(prev => [...prev, { ...record, id: generateId() }]);
  };

  const updateInterview = (id: string, record: Partial<InterviewRecord>) => {
    setInterviews(prev => prev.map(item => item.id === id ? { ...item, ...record } : item));
  };

  const deleteInterview = (id: string) => {
    setInterviews(prev => prev.filter(item => item.id !== id));
  };

  const importInterviews = (records: InterviewRecord[]) => {
    setInterviews(records.map(r => ({ ...r, id: r.id || generateId() })));
  };

  // Assignment CRUD
  const addAssignment = (record: Omit<AssignmentRecord, 'id'>) => {
    setAssignments(prev => [...prev, { ...record, id: generateId() }]);
  };

  const updateAssignment = (id: string, record: Partial<AssignmentRecord>) => {
    setAssignments(prev => prev.map(item => item.id === id ? { ...item, ...record } : item));
  };

  const deleteAssignment = (id: string) => {
    setAssignments(prev => prev.filter(item => item.id !== id));
  };

  const importAssignments = (records: AssignmentRecord[]) => {
    setAssignments(records.map(r => ({ ...r, id: r.id || generateId() })));
  };

  // Contest CRUD
  const addContest = (record: Omit<CodingContestRecord, 'id'>) => {
    setContests(prev => [...prev, { ...record, id: generateId() }]);
  };

  const updateContest = (id: string, record: Partial<CodingContestRecord>) => {
    setContests(prev => prev.map(item => item.id === id ? { ...item, ...record } : item));
  };

  const deleteContest = (id: string) => {
    setContests(prev => prev.filter(item => item.id !== id));
  };

  const importContests = (records: CodingContestRecord[]) => {
    setContests(records.map(r => ({ ...r, id: r.id || generateId() })));
  };

  // Placement CRUD
  const addPlacement = (record: Omit<PlacementRecord, 'id'>) => {
    setPlacements(prev => [...prev, { ...record, id: generateId() }]);
  };

  const updatePlacement = (id: string, record: Partial<PlacementRecord>) => {
    setPlacements(prev => prev.map(item => item.id === id ? { ...item, ...record } : item));
  };

  const deletePlacement = (id: string) => {
    setPlacements(prev => prev.filter(item => item.id !== id));
  };

  const importPlacements = (records: PlacementRecord[]) => {
    setPlacements(records.map(r => ({ ...r, id: r.id || generateId() })));
  };

  // Search
  const getStudentProfile = (regId: string): StudentProfile | null => {
    const studentInterviews = interviews.filter(i => i.regId === regId);
    const studentAssignments = assignments.filter(a => a.regId === regId);
    const studentContests = contests.filter(c => c.regId === regId);
    const studentPlacement = placements.find(p => p.regId === regId) || null;

    if (studentInterviews.length === 0 && studentAssignments.length === 0 && 
        studentContests.length === 0 && !studentPlacement) {
      return null;
    }

    const name = studentInterviews[0]?.name || 
                 studentAssignments[0]?.name || 
                 studentContests[0]?.name || 
                 studentPlacement?.name || '';

    return {
      regId,
      name,
      interviews: studentInterviews,
      assignments: studentAssignments,
      contests: studentContests,
      placement: studentPlacement
    };
  };

  const getAllStudentIds = (): string[] => {
    const ids = new Set<string>();
    interviews.forEach(i => ids.add(i.regId));
    assignments.forEach(a => ids.add(a.regId));
    contests.forEach(c => ids.add(c.regId));
    placements.forEach(p => ids.add(p.regId));
    return Array.from(ids).sort();
  };

  // Data management
  const clearAllData = () => {
    setInterviews([]);
    setAssignments([]);
    setContests([]);
    setPlacements([]);
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  };

  return (
    <DataContext.Provider value={{
      interviews,
      assignments,
      contests,
      placements,
      addInterview,
      updateInterview,
      deleteInterview,
      importInterviews,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      importAssignments,
      addContest,
      updateContest,
      deleteContest,
      importContests,
      addPlacement,
      updatePlacement,
      deletePlacement,
      importPlacements,
      getStudentProfile,
      getAllStudentIds,
      clearAllData
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
