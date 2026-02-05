import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Code, Briefcase, TrendingUp, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { interviews, assignments, contests, placements, getAllStudentIds } = useData();

  const totalStudents = getAllStudentIds().length;
  const completedAssignments = assignments.filter(a => a.completed).length;
  const placedStudents = placements.filter(p => p.status === 'Placed').length;
  const passedContests = contests.filter(c => c.status === 'Passed').length;

  const stats = [
    {
      title: 'Total Students',
      value: totalStudents,
      icon: Users,
      color: 'bg-blue-500',
      link: '/dashboard/search'
    },
    {
      title: 'Interview Records',
      value: interviews.length,
      icon: Users,
      color: 'bg-indigo-500',
      link: '/dashboard/interviews'
    },
    {
      title: 'Assignments',
      value: `${completedAssignments}/${assignments.length}`,
      subtitle: 'completed',
      icon: FileText,
      color: 'bg-green-500',
      link: '/dashboard/assignments'
    },
    {
      title: 'Contest Records',
      value: contests.length,
      subtitle: `${passedContests} passed`,
      icon: Code,
      color: 'bg-purple-500',
      link: '/dashboard/contests'
    },
    {
      title: 'Placements',
      value: placements.length,
      subtitle: `${placedStudents} placed`,
      icon: Briefcase,
      color: 'bg-orange-500',
      link: '/dashboard/placements'
    }
  ];

  const quickActions = [
    { label: 'Interview Records', icon: Users, path: '/dashboard/interviews', color: 'border-indigo-500 hover:bg-indigo-50' },
    { label: 'Assignment Records', icon: FileText, path: '/dashboard/assignments', color: 'border-green-500 hover:bg-green-50' },
    { label: 'Contest Records', icon: Code, path: '/dashboard/contests', color: 'border-purple-500 hover:bg-purple-50' },
    { label: 'Placement Status', icon: Briefcase, path: '/dashboard/placements', color: 'border-orange-500 hover:bg-orange-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Progress Management System</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} to={stat.link}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  {stat.subtitle && (
                    <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Database Modules</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.path} to={action.path}>
                <Card className={`border-2 ${action.color} transition-colors cursor-pointer`}>
                  <CardContent className="flex items-center gap-4 p-6">
                    <Icon className="h-8 w-8 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{action.label}</p>
                      <p className="text-sm text-muted-foreground">View & Manage</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Summary */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="text-sm">Total Students Tracked</span>
              <span className="font-bold">{totalStudents}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="text-sm">Assignment Completion Rate</span>
              <span className="font-bold">
                {assignments.length > 0 
                  ? `${((completedAssignments / assignments.length) * 100).toFixed(1)}%`
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="text-sm">Contest Pass Rate</span>
              <span className="font-bold">
                {contests.length > 0 
                  ? `${((passedContests / contests.length) * 100).toFixed(1)}%`
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="text-sm">Placement Rate</span>
              <span className="font-bold">
                {placements.length > 0 
                  ? `${((placedStudents / placements.length) * 100).toFixed(1)}%`
                  : 'N/A'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Getting Started
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 border rounded-lg">
              <p className="font-medium text-sm">📥 Import Your Data</p>
              <p className="text-xs text-muted-foreground mt-1">
                Go to any module and use the Import button to upload your Excel files
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <p className="font-medium text-sm">➕ Add Records Manually</p>
              <p className="text-xs text-muted-foreground mt-1">
                Use the Add button in each module to enter records one by one
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <p className="font-medium text-sm">🔍 Search Students</p>
              <p className="text-xs text-muted-foreground mt-1">
                Use Student Search to view complete profiles and generate PDF reports
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <p className="font-medium text-sm">📤 Export Data</p>
              <p className="text-xs text-muted-foreground mt-1">
                Export any module's data to Excel for backup or sharing
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
