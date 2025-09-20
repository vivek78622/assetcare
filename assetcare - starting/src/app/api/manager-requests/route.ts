import { NextRequest, NextResponse } from 'next/server'
import { ManagerRequestService } from '@/lib/managerRequestService'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, firstName, lastName, companyName, password } = body

    if (!email || !firstName || !lastName || !companyName || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    await ManagerRequestService.submitRequest(
      email,
      firstName,
      lastName,
      companyName,
      password
    )

    return NextResponse.json(
      { message: 'Manager request submitted successfully' },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('API Error submitting manager request:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to submit manager request' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const requests = await ManagerRequestService.getPendingRequests()
    return NextResponse.json({ requests })
  } catch (error: any) {
    console.error('API Error getting manager requests:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to get manager requests' },
      { status: 500 }
    )
  }
}