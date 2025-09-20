import { NextRequest, NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { sanitizeUserInput, validateId, validateFileName, safeLog } from '@/lib/security';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();
    const { startDate, endDate, companyId, filters } = sanitizeUserInput(rawData);
    
    if (!companyId || !validateId(companyId)) {
      return NextResponse.json({ error: 'Valid company ID is required' }, { status: 400 });
    }

    // Fetch data (same logic as generate route)
    const [tasksSnapshot, equipmentSnapshot, workersSnapshot] = await Promise.all([
      getDocs(query(collection(db, 'tasks'), where('companyId', '==', companyId), orderBy('updatedAt', 'desc'))),
      getDocs(query(collection(db, 'equipment'), where('companyId', '==', companyId))),
      getDocs(query(collection(db, 'users'), where('companyId', '==', companyId), where('role', '==', 'worker')))
    ]);

    const tasks = tasksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const equipment = equipmentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const workers = workersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Filter tasks by date range
    let filteredTasks = tasks;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      filteredTasks = tasks.filter(task => {
        const taskDate = task.updatedAt?.toDate ? task.updatedAt.toDate() : new Date(task.updatedAt);
        return taskDate >= start && taskDate <= end;
      });
    }

    // Apply filters
    if (filters?.equipment) filteredTasks = filteredTasks.filter(task => task.equipmentId === filters.equipment);
    if (filters?.worker) filteredTasks = filteredTasks.filter(task => task.assignedTo === filters.worker);
    if (filters?.status) filteredTasks = filteredTasks.filter(task => task.status === filters.status);

    // Calculate summary
    const summary = {
      totalTasks: filteredTasks.length,
      completed: filteredTasks.filter(t => t.status === 'completed').length,
      overdue: filteredTasks.filter(t => t.status === 'overdue').length,
      rescheduled: filteredTasks.filter(t => t.rescheduleRequested).length,
      inProgress: filteredTasks.filter(t => t.status === 'in-progress').length
    };
    summary.completionRate = summary.totalTasks > 0 ? Math.round((summary.completed / summary.totalTasks) * 100) : 0;

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('PM Report');

    // Header Section
    worksheet.mergeCells('A1:K1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = 'Preventive Maintenance Report';
    titleCell.font = { size: 18, bold: true };
    titleCell.alignment = { horizontal: 'center' };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };
    titleCell.font.color = { argb: 'FFFFFFFF' };

    // Report metadata
    worksheet.getCell('A3').value = 'Generated On:';
    worksheet.getCell('B3').value = new Date().toLocaleDateString();
    worksheet.getCell('A4').value = 'Report Period:';
    worksheet.getCell('B4').value = startDate && endDate ? `${startDate} to ${endDate}` : 'All Time';
    worksheet.getCell('A5').value = 'Company ID:';
    worksheet.getCell('B5').value = companyId;

    // Summary Section
    worksheet.getCell('A7').value = 'Summary';
    worksheet.getCell('A7').font = { size: 14, bold: true };
    
    const summaryHeaders = ['Metric', 'Value'];
    const summaryData = [
      ['Total Tasks Assigned', summary.totalTasks],
      ['Completed', summary.completed],
      ['Overdue', summary.overdue],
      ['Rescheduled', summary.rescheduled],
      ['In Progress', summary.inProgress],
      ['Completion Rate', `${summary.completionRate}%`]
    ];

    // Add summary table
    worksheet.addRow([]);
    const summaryHeaderRow = worksheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell(cell => {
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE7E6E6' } };
    });

    summaryData.forEach(([metric, value]) => {
      const row = worksheet.addRow([metric, value]);
      // Color code based on metric
      if (metric === 'Completed') {
        row.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } };
      } else if (metric === 'Overdue') {
        row.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' } };
        row.getCell(2).font = { color: { argb: 'FFFFFFFF' } };
      } else if (metric === 'Rescheduled') {
        row.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC000' } };
      }
    });

    // Detailed Task Report
    worksheet.addRow([]);
    worksheet.addRow([]);
    const detailTitleCell = worksheet.getCell(`A${worksheet.rowCount}`);
    detailTitleCell.value = 'Detailed Task Report';
    detailTitleCell.font = { size: 14, bold: true };

    // Headers for detailed table
    const headers = [
      'Equipment Name', 'Category', 'Serial No', 'Assigned Worker', 
      'PM Frequency', 'Scheduled Date', 'Due Date', 'Completion Date', 
      'Status', 'Remarks', 'Attachments'
    ];

    worksheet.addRow([]);
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell(cell => {
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };
      cell.font.color = { argb: 'FFFFFFFF' };
      cell.alignment = { horizontal: 'center' };
    });

    // Create maps for lookup
    const equipmentMap = new Map(equipment.map(e => [e.id, e]));
    const workerMap = new Map(workers.map(w => [w.id, w]));

    // Add task data
    filteredTasks.forEach(task => {
      const equipmentData = equipmentMap.get(task.equipmentId) || {};
      const workerData = workerMap.get(task.assignedTo) || {};
      
      const row = worksheet.addRow([
        equipmentData.name || task.equipmentName || 'Unknown',
        equipmentData.category || 'N/A',
        equipmentData.serialNumber || equipmentData.equipmentId || 'N/A',
        workerData.name || task.assignedToName || 'Unknown',
        equipmentData.pmFrequency || 'N/A',
        task.createdAt ? (task.createdAt.toDate ? task.createdAt.toDate().toLocaleDateString() : new Date(task.createdAt).toLocaleDateString()) : 'N/A',
        task.dueDate || 'N/A',
        task.completedAt ? (task.completedAt.toDate ? task.completedAt.toDate().toLocaleDateString() : new Date(task.completedAt).toLocaleDateString()) : '-',
        task.status || 'pending',
        task.remarks || task.workerRemarks || '-',
        task.attachments?.join(', ') || '-'
      ]);

      // Color code status column
      const statusCell = row.getCell(9);
      switch (task.status) {
        case 'completed':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } };
          statusCell.value = '✅ Completed';
          break;
        case 'overdue':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' } };
          statusCell.font = { color: { argb: 'FFFFFFFF' } };
          statusCell.value = '❌ Overdue';
          break;
        case 'in-progress':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF5B9BD5' } };
          statusCell.font = { color: { argb: 'FFFFFFFF' } };
          statusCell.value = '⏳ In Progress';
          break;
        default:
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC000' } };
          statusCell.value = '🔄 Pending';
      }
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      column.width = 15;
    });

    // Footer
    worksheet.addRow([]);
    worksheet.addRow([]);
    const footerCell = worksheet.getCell(`A${worksheet.rowCount}`);
    footerCell.value = 'Generated by AssetCare PM System';
    footerCell.font = { italic: true, size: 10 };
    footerCell.alignment = { horizontal: 'center' };

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();

    // Return Excel file
    const baseFileName = `PM_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    const fileName = validateFileName(baseFileName) ? baseFileName : 'PM_Report.xlsx';
    
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileName}"`
      }
    });

  } catch (error) {
    safeLog('error', 'Error generating Excel report', error);
    return NextResponse.json({ error: 'Failed to generate Excel report' }, { status: 500 });
  }
}