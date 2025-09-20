import { NextRequest, NextResponse } from 'next/server'
import { TaskService } from '@/lib/services/taskService'
import { sanitizeUserInput, validateId, safeLog, verifyUserCompanyAccess } from '@/lib/security'

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json()
    const sanitizedBody = sanitizeUserInput(rawBody)
    const { action, ...data } = sanitizedBody
    const userUid = request.headers.get('x-user-uid')
    
    if (!userUid) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    
    // Validate required IDs
    if (data.taskId && !validateId(data.taskId)) {
      return NextResponse.json({ success: false, error: 'Invalid task ID' }, { status: 400 })
    }
    if (data.companyId && !validateId(data.companyId)) {
      return NextResponse.json({ success: false, error: 'Invalid company ID' }, { status: 400 })
    }
    
    // Verify user has access to company data
    if (data.companyId && !(await verifyUserCompanyAccess(userUid, data.companyId))) {
      return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 })
    }

    switch (action) {
      case 'create':
        const result = await TaskService.createTask(data.managerUid, data.companyId, data.taskData)
        return NextResponse.json(result)

      case 'reassign':
        const reassignResult = await TaskService.reassignTask(data.taskId, data.newWorkerUid, data.managerUid)
        return NextResponse.json(reassignResult)

      case 'update':
        const updateResult = await TaskService.updateTask(data.taskId, data.updates, data.userUid)
        return NextResponse.json(updateResult)

      case 'complete':
        const completeResult = await TaskService.markTaskComplete(data.taskId, data.workerUid, data.remarks)
        return NextResponse.json(completeResult)

      case 'delete':
        const deleteResult = await TaskService.deleteTask(data.taskId, data.managerUid)
        return NextResponse.json(deleteResult)

      default:
        return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
    }
  } catch (error: any) {
    safeLog('error', 'Task API error', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}