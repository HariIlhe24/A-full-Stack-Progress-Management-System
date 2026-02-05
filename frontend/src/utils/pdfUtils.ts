import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { StudentProfile } from '@/types/progress';

export function generateStudentPDF(profile: StudentProfile) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Progress Report', pageWidth / 2, 20, { align: 'center' });
  
  // Student Info
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`Student Name: ${profile.name}`, 20, 35);
  doc.text(`Registration ID: ${profile.regId}`, 20, 43);
  doc.text(`Report Generated: ${new Date().toLocaleDateString()}`, 20, 51);
  
  let yPosition = 65;
  
  // Interview Records
  if (profile.interviews.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Interview Records', 20, yPosition);
    yPosition += 5;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Mock No', 'Date', 'Type', 'Expert', 'Technical', 'Coding', 'Total']],
      body: profile.interviews.map(i => [
        i.mockNo,
        i.date,
        i.interviewType,
        i.expertName,
        i.technicalMarks,
        i.codingMarks,
        i.totalMarks
      ]),
      theme: 'striped',
      headStyles: { fillColor: [41, 128, 185] },
      margin: { left: 20, right: 20 }
    });
    
    yPosition = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  }
  
  // Check if we need a new page
  if (yPosition > 240) {
    doc.addPage();
    yPosition = 20;
  }
  
  // Assignment Records
  if (profile.assignments.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Assignment Records', 20, yPosition);
    yPosition += 5;
    
    const completedCount = profile.assignments.filter(a => a.completed).length;
    const totalAssignments = profile.assignments.length;
    const completionRate = ((completedCount / totalAssignments) * 100).toFixed(1);
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Assignment No', 'Status']],
      body: profile.assignments.map(a => [
        a.assignmentNo,
        a.completed ? 'Completed ✓' : 'Pending'
      ]),
      theme: 'striped',
      headStyles: { fillColor: [39, 174, 96] },
      margin: { left: 20, right: 20 }
    });
    
    yPosition = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text(`Completion Rate: ${completionRate}% (${completedCount}/${totalAssignments})`, 20, yPosition);
    yPosition += 15;
  }
  
  // Check if we need a new page
  if (yPosition > 240) {
    doc.addPage();
    yPosition = 20;
  }
  
  // Contest Records
  if (profile.contests.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Coding Contest Records', 20, yPosition);
    yPosition += 5;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Contest No', 'Date', 'Status', 'Score']],
      body: profile.contests.map(c => [
        c.contestNo,
        c.date,
        c.status,
        c.score
      ]),
      theme: 'striped',
      headStyles: { fillColor: [155, 89, 182] },
      margin: { left: 20, right: 20 }
    });
    
    yPosition = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  }
  
  // Check if we need a new page
  if (yPosition > 240) {
    doc.addPage();
    yPosition = 20;
  }
  
  // Placement Status
  if (profile.placement) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Placement Status', 20, yPosition);
    yPosition += 5;
    
    autoTable(doc, {
      startY: yPosition,
      head: [['Mock Avg', 'Assignment Grade', 'Coding Avg', 'Final Score', 'Status']],
      body: [[
        profile.placement.mockAvg,
        profile.placement.assignmentGrade,
        profile.placement.codingAvg,
        profile.placement.finalScore,
        profile.placement.status
      ]],
      theme: 'striped',
      headStyles: { fillColor: [230, 126, 34] },
      margin: { left: 20, right: 20 }
    });
  }
  
  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Page ${i} of ${pageCount} | Progress Management System`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }
  
  // Save
  doc.save(`${profile.name}_${profile.regId}_Report.pdf`);
}
