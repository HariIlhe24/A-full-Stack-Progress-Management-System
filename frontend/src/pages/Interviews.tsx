import { useState, useRef } from 'react';
import { useData } from '@/contexts/DataContext';
import { InterviewRecord } from '@/types/progress';
import { exportToExcel, importInterviewsFromExcel } from '@/utils/excelUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Upload, Download, Pencil, Trash2, Users } from 'lucide-react';

export default function Interviews() {
  const { interviews, addInterview, updateInterview, deleteInterview, importInterviews } = useData();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<InterviewRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  const [formData, setFormData] = useState({
    regId: '',
    name: '',
    mockNo: 1,
    date: '',
    expertName: '',
    interviewType: 'Mock' as 'HR' | 'Technical' | 'Mock',
    technicalMarks: 0,
    codingMarks: 0,
    totalMarks: 0
  });

  const resetForm = () => {
    setFormData({
      regId: '',
      name: '',
      mockNo: 1,
      date: '',
      expertName: '',
      interviewType: 'Mock',
      technicalMarks: 0,
      codingMarks: 0,
      totalMarks: 0
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRecord) {
      updateInterview(editingRecord.id, formData);
      toast({ title: 'Record updated successfully' });
    } else {
      addInterview(formData);
      toast({ title: 'Record added successfully' });
    }
    setIsAddDialogOpen(false);
    setEditingRecord(null);
    resetForm();
  };

  const handleEdit = (record: InterviewRecord) => {
    setEditingRecord(record);
    setFormData({
      regId: record.regId,
      name: record.name,
      mockNo: record.mockNo,
      date: record.date,
      expertName: record.expertName,
      interviewType: record.interviewType,
      technicalMarks: record.technicalMarks,
      codingMarks: record.codingMarks,
      totalMarks: record.totalMarks
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteInterview(deleteId);
      toast({ title: 'Record deleted successfully' });
      setDeleteId(null);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const records = await importInterviewsFromExcel(file);
      importInterviews(records);
      toast({ title: `Imported ${records.length} records successfully` });
    } catch (error) {
      toast({ title: 'Import failed', description: 'Please check the file format', variant: 'destructive' });
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = () => {
    const dataToExport = interviews.map(({ id, ...rest }) => rest);
    exportToExcel(dataToExport, 'interview_records', 'Interviews');
    toast({ title: 'Exported successfully' });
  };

  const filteredInterviews = filterType === 'all' 
    ? interviews 
    : interviews.filter(i => i.interviewType === filterType);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6" />
            Interview Records
          </h1>
          <p className="text-muted-foreground">Manage mock interview data</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".xlsx,.xls"
            className="hidden"
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={interviews.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            if (!open) {
              setEditingRecord(null);
              resetForm();
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingRecord ? 'Edit Record' : 'Add Interview Record'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="regId">Reg ID</Label>
                    <Input
                      id="regId"
                      value={formData.regId}
                      onChange={(e) => setFormData({ ...formData, regId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mockNo">Mock No</Label>
                    <Input
                      id="mockNo"
                      type="number"
                      min="1"
                      value={formData.mockNo}
                      onChange={(e) => setFormData({ ...formData, mockNo: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expertName">Expert Name</Label>
                    <Input
                      id="expertName"
                      value={formData.expertName}
                      onChange={(e) => setFormData({ ...formData, expertName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="interviewType">Type</Label>
                    <Select
                      value={formData.interviewType}
                      onValueChange={(value: 'HR' | 'Technical' | 'Mock') => 
                        setFormData({ ...formData, interviewType: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="HR">HR</SelectItem>
                        <SelectItem value="Technical">Technical</SelectItem>
                        <SelectItem value="Mock">Mock</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="technicalMarks">Technical</Label>
                    <Input
                      id="technicalMarks"
                      type="number"
                      min="0"
                      value={formData.technicalMarks}
                      onChange={(e) => setFormData({ ...formData, technicalMarks: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="codingMarks">Coding</Label>
                    <Input
                      id="codingMarks"
                      type="number"
                      min="0"
                      value={formData.codingMarks}
                      onChange={(e) => setFormData({ ...formData, codingMarks: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="totalMarks">Total</Label>
                    <Input
                      id="totalMarks"
                      type="number"
                      min="0"
                      value={formData.totalMarks}
                      onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  {editingRecord ? 'Update Record' : 'Add Record'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filter */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Filter by Type</CardTitle>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="HR">HR</SelectItem>
                <SelectItem value="Technical">Technical</SelectItem>
                <SelectItem value="Mock">Mock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {filteredInterviews.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No interview records found</p>
              <p className="text-sm">Add records manually or import from Excel</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reg ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Mock No</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Expert</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Technical</TableHead>
                    <TableHead className="text-right">Coding</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInterviews.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.regId}</TableCell>
                      <TableCell>{record.name}</TableCell>
                      <TableCell>{record.mockNo}</TableCell>
                      <TableCell>{record.date}</TableCell>
                      <TableCell>{record.expertName}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          record.interviewType === 'HR' ? 'bg-blue-100 text-blue-700' :
                          record.interviewType === 'Technical' ? 'bg-purple-100 text-purple-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {record.interviewType}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">{record.technicalMarks}</TableCell>
                      <TableCell className="text-right">{record.codingMarks}</TableCell>
                      <TableCell className="text-right font-medium">{record.totalMarks}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(record)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(record.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Record?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the interview record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
