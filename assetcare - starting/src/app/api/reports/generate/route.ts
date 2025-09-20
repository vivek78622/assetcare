import { NextRequest, NextResponse } from 'next/server';
import { generateExcelReport } from '@/lib/reportGenerator';
import { getReportData } from '../../../../../firebase/reports/reportService';
import { sanitizeUserInput, validateId, sanitizePath, validateFileName, safeLog } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();
    const { startDate, endDate, companyId, filters } = sanitizeUserInput(rawData);
    
    if (!validateId(companyId)) {
      return NextResponse.json({ error: 'Invalid company ID' }, { status: 400 });
    }
    
    // Fetch report data
    const reportData = await getReportData(companyId, startDate, endDate, filters);
    
    // Generate Excel buffer
    const excelBuffer = await generateExcelReport(reportData);
    
    const baseFileName = `PM_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    const fileName = validateFileName(baseFileName) ? baseFileName : 'PM_Report.xlsx';
    
    return new NextResponse(excelBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    safeLog('error', 'Report generation error', error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}