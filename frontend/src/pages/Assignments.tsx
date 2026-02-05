import { useState, useRef } from 'react';
import { useData } from '@/contexts/DataContext';
import { AssignmentRecord } from '@/types/progress';
import { exportToExcel, importAssignmentsFromExcel } from '@/utils/excelUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Plus, Upload, Download, Pencil, Trash2, FileText, CheckCircle, XCircle } from 'lucide-react';

export default function Assignments() {
  const { assignments, addAssignment, updateAssignment, deleteAssignment, importAssignments } = useData();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AssignmentRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [formData, setFormData] = useState({
    regId: '',
    name: '',
    assignmentNo: 1,
    completed: false
  });

  const resetForm = () => {
    setFormData({
      regId: '',
      name: '',
      assignmentNo: 1,
      completed: false
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRecord) {
      updateAssignment(editingRecord.id, formData);
      toast({ title: 'Record updated successfully' });
    } else {
      addAssignment(formData);
      toast({ title: 'Record added successfully' });
    }
    setIsAddDialogOpen(false);
    setEditingRecord(null);
    resetForm();
  };

  const handleEdit = (record: AssignmentRecord) => {
    setEditingRecord(record);
    setFormData({
      regId: record.regId,
      name: record.name,
      assignmentNo: record.assignmentNo,
      completed: record.completed
    });
    setIsAddDialogOpen(true);
  };

  const handleToggleComplete = (record: AssignmentRecord) => {
    updateAssignment(record.id, { completed: !record.completed });
    toast({ title: `Assignment marked as ${!record.completed ? 'completed' : 'pending'}` });
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteAssignment(deleteId);
      toast({ title: 'Record deleted successfully' });
      setDeleteId(null);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const records = await importAssignmentsFromExcel(file);
      importAssignments(records);
      toast({ title: `Imported ${records.length} records successfully` });
    } catch (error) {
      toast({ title: 'Import failed', description: 'Please check the file format', variant: 'destructive' });
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = () => {
    const dataToExport = assignments.map(({ id, ...rest }) => ({
      ...rest,
      completed: rest.completed ? 'Yes' : 'No'
    }));
    exportToExcel(dataToExport, 'assignment_records', 'Assignments');
    toast({ title: 'Exported successfully' });
  };

  const filteredAssignments = filterStatus === 'all' 
    ? assignments 
    : assignments.filter(a => filterStatus === 'completed' ? a.completed : !a.completed);

  const completedCount = assignments.filter(a => a.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6" />
            Assignment Records
          </h1>
          <p className="text-muted-foreground">
            {completedCount}/{assignments.length} completed
          </p>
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
          <Button variant="outline" onClick={handleExport} disabled={assignments.length === 0}>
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
                <DialogTitle>{editingRecord ? 'Edit Record' : 'Add Assignment Record'}</DialogTitle>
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
                <div className="space-y-2">
                  <Label htmlFor="assignmentNo">Assignment No</Label>
                  <Input
                    id="assignmentNo"
                    type="number"
                    min="1"
                    value={formData.assignmentNo}
                    onChange={(e) => setFormData({ ...formData, assignmentNo: parseInt(e.target.value) })}
                    required
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="completed"
                    checked={formData.completed}
                    onCheckedChange={(checked) => setFormData({ ...formData, completed: !!checked })}
                  />
                  <Label htmlFor="completed">Completed</Label>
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
            <CardTitle className="text-base">Filter by Status</CardTitle>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {filteredAssignments.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No assignment records found</p>
              <p className="text-sm">Add records manually or import from Excel</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reg ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Assignment No</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignments.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.regId}</TableCell>
                      <TableCell>{record.name}</TableCell>
                      <TableCell>{record.assignmentNo}</TableCell>
                      <TableCell>
                        <button
                          onClick={() => handleToggleComplete(record)}
                          className="flex items-center gap-2 hover:opacity-70 transition-opacity"
                        >
                          {record.completed ? (
                            <>
                              <CheckCircle className="h-5 w-5 text-green-500" />
                              <span className="text-green-600 font-medium">Completed</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-5 w-5 text-gray-400" />
                              <span className="text-muted-foreground">Pending</span>
                            </>
                          )}
                        </button>
                      </TableCell>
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
              This action cannot be undone. This will permanently delete the assignment record.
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
