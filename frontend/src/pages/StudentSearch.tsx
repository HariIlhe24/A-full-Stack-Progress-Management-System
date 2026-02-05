import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { StudentProfile } from '@/types/progress';
import { generateStudentPDF } from '@/utils/pdfUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Search, FileDown, User, Users, FileText, Code, Briefcase, CheckCircle, XCircle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function StudentSearch() {
  const { getStudentProfile, getAllStudentIds } = useData();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [profile, setProfile] = useState<StudentProfile | null>(null);

  const studentIds = getAllStudentIds();

  const handleSearch = () => {
    const searchId = searchQuery.trim() || selectedStudent;
    if (!searchId) {
      toast({ title: 'Please enter or select a student ID', variant: 'destructive' });
      return;
    }

    const foundProfile = getStudentProfile(searchId);
    if (foundProfile) {
      setProfile(foundProfile);
      toast({ title: `Found ${foundProfile.name}'s records` });
    } else {
      setProfile(null);
      toast({ title: 'No records found for this student', variant: 'destructive' });
    }
  };

  const handleDownloadPDF = () => {
    if (profile) {
      generateStudentPDF(profile);
      toast({ title: 'PDF report downloaded successfully' });
    }
  };

  // Prepare chart data
  const interviewChartData = profile?.interviews
    .sort((a, b) => a.mockNo - b.mockNo)
    .map(i => ({
      name: `Mock ${i.mockNo}`,
      technical: i.technicalMarks,
      coding: i.codingMarks,
      total: i.totalMarks
    })) || [];

  const contestChartData = profile?.contests
    .sort((a, b) => a.contestNo - b.contestNo)
    .map(c => ({
      name: `Contest ${c.contestNo}`,
      score: c.score
    })) || [];

  const assignmentCompletionData = profile?.assignments ? [
    { name: 'Completed', value: profile.assignments.filter(a => a.completed).length, color: '#22c55e' },
    { name: 'Pending', value: profile.assignments.filter(a => !a.completed).length, color: '#ef4444' }
  ] : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Passed':
      case 'Placed': return 'bg-green-100 text-green-700';
      case 'In Progress':
      case 'Attempted': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-red-100 text-red-700';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Search className="h-6 w-6" />
          Student Search
        </h1>
        <p className="text-muted-foreground">Search student records and generate reports</p>
      </div>

      {/* Search Form */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Enter Reg ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="text-muted-foreground self-center">or</div>
            <div className="flex-1">
              <Select value={selectedStudent} onValueChange={(value) => {
                setSelectedStudent(value);
                setSearchQuery('');
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select from list..." />
                </SelectTrigger>
                <SelectContent>
                  {studentIds.map(id => (
                    <SelectItem key={id} value={id}>{id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {profile && (
        <div className="space-y-6">
          {/* Student Header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{profile.name}</h2>
                    <p className="text-muted-foreground">Reg ID: {profile.regId}</p>
                  </div>
                </div>
                <Button onClick={handleDownloadPDF}>
                  <FileDown className="h-4 w-4 mr-2" />
                  Download PDF Report
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats Overview */}
          <div className="grid gap-4 sm:grid-cols-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <Users className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
                <p className="text-2xl font-bold">{profile.interviews.length}</p>
                <p className="text-sm text-muted-foreground">Interviews</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <FileText className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">
                  {profile.assignments.filter(a => a.completed).length}/{profile.assignments.length}
                </p>
                <p className="text-sm text-muted-foreground">Assignments</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Code className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                <p className="text-2xl font-bold">{profile.contests.length}</p>
                <p className="text-sm text-muted-foreground">Contests</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Briefcase className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                <p className="text-2xl font-bold">{profile.placement?.status || 'N/A'}</p>
                <p className="text-sm text-muted-foreground">Placement</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          {(interviewChartData.length > 0 || contestChartData.length > 0 || assignmentCompletionData.some(d => d.value > 0)) && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Interview Progress */}
              {interviewChartData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Interview Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={interviewChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} name="Total" />
                        <Line type="monotone" dataKey="technical" stroke="#22c55e" strokeWidth={2} name="Technical" />
                        <Line type="monotone" dataKey="coding" stroke="#f59e0b" strokeWidth={2} name="Coding" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Contest Scores */}
              {contestChartData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Contest Scores</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={contestChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="score" fill="#8b5cf6" name="Score" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Assignment Completion */}
              {assignmentCompletionData.some(d => d.value > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Assignment Completion</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={assignmentCompletionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {assignmentCompletionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Detailed Records */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Interviews */}
            {profile.interviews.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Interview Records
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mock</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profile.interviews.map(i => (
                        <TableRow key={i.id}>
                          <TableCell>{i.mockNo}</TableCell>
                          <TableCell>{i.date}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded text-xs ${
                              i.interviewType === 'HR' ? 'bg-blue-100 text-blue-700' :
                              i.interviewType === 'Technical' ? 'bg-purple-100 text-purple-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {i.interviewType}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-medium">{i.totalMarks}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* Assignments */}
            {profile.assignments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Assignment Records
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Assignment No</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profile.assignments.map(a => (
                        <TableRow key={a.id}>
                          <TableCell>{a.assignmentNo}</TableCell>
                          <TableCell>
                            {a.completed ? (
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle className="h-4 w-4" />
                                Completed
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <XCircle className="h-4 w-4" />
                                Pending
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* Contests */}
            {profile.contests.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    Contest Records
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Contest</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profile.contests.map(c => (
                        <TableRow key={c.id}>
                          <TableCell>{c.contestNo}</TableCell>
                          <TableCell>{c.date}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(c.status)}`}>
                              {c.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-medium">{c.score}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* Placement */}
            {profile.placement && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Placement Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-sm">Mock Average</span>
                      <span className="font-bold">{profile.placement.mockAvg}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-sm">Assignment Grade</span>
                      <span className="font-bold">{profile.placement.assignmentGrade}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-sm">Coding Average</span>
                      <span className="font-bold">{profile.placement.codingAvg}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-sm">Final Score</span>
                      <span className="font-bold">{profile.placement.finalScore}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-sm">Status</span>
                      <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor(profile.placement.status)}`}>
                        {profile.placement.status}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!profile && studentIds.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No student records found</p>
            <p className="text-sm text-muted-foreground">Import data in the database modules first</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
