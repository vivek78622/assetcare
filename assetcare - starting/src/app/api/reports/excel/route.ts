import { NextRequest, NextResponse } from 'next/server';
import { generateExcelReport, ReportData } from '@/lib/reportGenerator';
import { sanitizeForLog, sanitizeUserInput, validateId, validateFileName, safeLog } from '@/lib/security';
import { tasksAPI, equipmentAPI, workersAPI } from '@/lib/api';

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();
    const sanitizedData = sanitizeUserInput(rawData);
    const { startDate, endDate, companyId, generatedBy, filters } = sanitizedData;
    
    if (!startDate || !endDate || !companyId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }
    
    if (!validateId(companyId)) {
      return NextResponse.json({ error: 'Invalid company ID' }, { status: 400 });
    }

    // Fetch real data from Firebase
    const [tasks, equipment, workers] = await Promise.all([
      tasksAPI.getTasks(companyId),
      equipmentAPI.getEquipment(companyId),
      workersAPI.getWorkers(companyId)
    ]);

    // Create equipment lookup map
    const equipmentMap = new Map(equipment.map(eq => [eq.id, eq]));
    const workerMap = new Map(workers.map(w => [w.id, w]));

    const reportData: ReportData = {
      companyName: 'AssetCare Company',
      reportPeriod: `${startDate} → ${endDate}`,
      generatedBy: generatedBy || 'Manager',
      summary: {
        totalTasks: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        overdue: tasks.filter(t => t.status === 'overdue').length,
        rescheduled: tasks.filter(t => t.status === 'rescheduled').length,
        completionRate: Math.round((tasks.filter(t => t.status === 'completed').length / Math.max(tasks.length, 1)) * 100)
      },
      details: tasks.map(task => {
        const taskEquipment = equipmentMap.get(task.equipmentId) || 
                             equipment.find(eq => eq.name === task.equipmentName || eq.name === task.equipment);
        const worker = workerMap.get(task.assignedTo);
        
        return {
          equipmentName: task.equipmentName || taskEquipment?.name || task.equipment || 'Unknown Equipment',
          category: task.category || taskEquipment?.category || 'General',
          serialNumber: taskEquipment?.serialNumber || taskEquipment?.equipmentId || task.equipmentId || '',
          assignedWorker: worker?.name || 'Unassigned',
          frequency: task.frequency || taskEquipment?.pmFrequency || 'Monthly',
          scheduledDate: task.createdAt?.toDate ? task.createdAt.toDate().toLocaleDateString() : new Date(task.createdAt).toLocaleDateString(),
          dueDate: task.dueDate?.toDate ? task.dueDate.toDate().toLocaleDateString() : new Date(task.dueDate).toLocaleDateString(),
          completionDate: task.status === 'completed' ? (task.completedAt?.toDate ? task.completedAt.toDate().toLocaleDateString() : '') : '-',
          status: task.status || 'pending',
          remarks: task.remarks || task.description || '',
          attachments: task.attachments || []
        };
      })
    };

    const buffer = await generateExcelReport(reportData);
    
    const baseFileName = `PM_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    const fileName = validateFileName(baseFileName) ? baseFileName : 'PM_Report.xlsx';
    
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': buffer.length.toString()
      }
    });
    
  } catch (error) {
    safeLog('error', 'Excel report generation error', error);
    return NextResponse.json({ error: 'Failed to generate Excel report' }, { status: 500 });
  }
}