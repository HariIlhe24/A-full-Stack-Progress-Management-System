import { useState, useRef } from 'react';
import { useData } from '@/contexts/DataContext';
import { PlacementRecord } from '@/types/progress';
import { exportToExcel, importPlacementsFromExcel } from '@/utils/excelUtils';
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
import { Plus, Upload, Download, Pencil, Trash2, Briefcase } from 'lucide-react';

export default function Placements() {
  const { placements, addPlacement, updatePlacement, deletePlacement, importPlacements } = useData();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PlacementRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [formData, setFormData] = useState({
    regId: '',
    name: '',
    mockAvg: 0,
    assignmentGrade: '',
    codingAvg: 0,
    finalScore: 0,
    status: 'Not Placed' as 'Placed' | 'In Progress' | 'Not Placed'
  });

  const resetForm = () => {
    setFormData({
      regId: '',
      name: '',
      mockAvg: 0,
      assignmentGrade: '',
      codingAvg: 0,
      finalScore: 0,
      status: 'Not Placed'
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRecord) {
      updatePlacement(editingRecord.id, formData);
      toast({ title: 'Record updated successfully' });
    } else {
      addPlacement(formData);
      toast({ title: 'Record added successfully' });
    }
    setIsAddDialogOpen(false);
    setEditingRecord(null);
    resetForm();
  };

  const handleEdit = (record: PlacementRecord) => {
    setEditingRecord(record);
    setFormData({
      regId: record.regId,
      name: record.name,
      mockAvg: record.mockAvg,
      assignmentGrade: record.assignmentGrade,
      codingAvg: record.codingAvg,
      finalScore: record.finalScore,
      status: record.status
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteId) {
      deletePlacement(deleteId);
      toast({ title: 'Record deleted successfully' });
      setDeleteId(null);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const records = await importPlacementsFromExcel(file);
      importPlacements(records);
      toast({ title: `Imported ${records.length} records successfully` });
    } catch (error) {
      toast({ title: 'Import failed', description: 'Please check the file format', variant: 'destructive' });
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = () => {
    const dataToExport = placements.map(({ id, ...rest }) => rest);
    exportToExcel(dataToExport, 'placement_records', 'Placements');
    toast({ title: 'Exported successfully' });
  };

  const filteredPlacements = filterStatus === 'all' 
    ? placements 
    : placements.filter(p => p.status === filterStatus);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Placed': return 'bg-green-100 text-green-700';
      case 'In Progress': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-red-100 text-red-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Briefcase className="h-6 w-6" />
            Placement Status
          </h1>
          <p className="text-muted-foreground">Manage placement records</p>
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
          <Button variant="outline" onClick={handleExport} disabled={placements.length === 0}>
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
                <DialogTitle>{editingRecord ? 'Edit Record' : 'Add Placement Record'}</DialogTitle>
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
                    <Label htmlFor="mockAvg">Mock Avg</Label>
                    <Input
                      id="mockAvg"
                      type="number"
                      step="0.01"
                      value={formData.mockAvg}
                      onChange={(e) => setFormData({ ...formData, mockAvg: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="assignmentGrade">Assignment Grade</Label>
                    <Input
                      id="assignmentGrade"
                      value={formData.assignmentGrade}
                      onChange={(e) => setFormData({ ...formData, assignmentGrade: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="codingAvg">Coding Avg</Label>
                    <Input
                      id="codingAvg"
                      type="number"
                      step="0.01"
                      value={formData.codingAvg}
                      onChange={(e) => setFormData({ ...formData, codingAvg: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="finalScore">Final Score</Label>
                    <Input
                      id="finalScore"
                      type="number"
                      step="0.01"
                      value={formData.finalScore}
                      onChange={(e) => setFormData({ ...formData, finalScore: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: 'Placed' | 'In Progress' | 'Not Placed') => 
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Placed">Placed</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Not Placed">Not Placed</SelectItem>
                    </SelectContent>
                  </Select>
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
                <SelectItem value="Placed">Placed</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Not Placed">Not Placed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {filteredPlacements.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No placement records found</p>
              <p className="text-sm">Add records manually or import from Excel</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reg ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Mock Avg</TableHead>
                    <TableHead>Assignment Grade</TableHead>
                    <TableHead className="text-right">Coding Avg</TableHead>
                    <TableHead className="text-right">Final Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlacements.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.regId}</TableCell>
                      <TableCell>{record.name}</TableCell>
                      <TableCell className="text-right">{record.mockAvg}</TableCell>
                      <TableCell>{record.assignmentGrade}</TableCell>
                      <TableCell className="text-right">{record.codingAvg}</TableCell>
                      <TableCell className="text-right font-medium">{record.finalScore}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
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
              This action cannot be undone. This will permanently delete the placement record.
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
