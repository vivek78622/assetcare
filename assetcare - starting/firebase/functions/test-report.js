// Test script for report generation
const admin = require('firebase-admin');

// Initialize Firebase Admin (use your service account key)
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  projectId: 'your-project-id'
});

const db = admin.firestore();

async function testReportGeneration() {
  try {
    console.log('Testing report generation...');
    
    // Create sample task data
    const companyId = 'test-company-123';
    const tasksRef = db.collection('companies').doc(companyId).collection('tasks');
    
    const sampleTasks = [
      {
        taskName: 'HVAC Filter Replacement',
        equipment: 'HVAC Unit A-1',
        assignedTo: 'worker-123',
        assignedToName: 'John Smith',
        status: 'completed',
        priority: 'high',
        createdAt: admin.firestore.Timestamp.now(),
        dueDate: admin.firestore.Timestamp.now(),
        completedDate: admin.firestore.Timestamp.now()
      },
      {
        taskName: 'Pump Maintenance',
        equipment: 'Water Pump #3',
        assignedTo: 'worker-456',
        assignedToName: 'Sarah Johnson',
        status: 'pending',
        priority: 'medium',
        createdAt: admin.firestore.Timestamp.now(),
        dueDate: admin.firestore.Timestamp.now()
      }
    ];
    
    // Add sample tasks
    for (const task of sampleTasks) {
      await tasksRef.add(task);
    }
    
    console.log('Sample tasks created successfully');
    console.log('You can now test the generateReport function with:');
    console.log(`companyId: ${companyId}`);
    console.log('startDate: 2024-01-01');
    console.log('endDate: 2024-12-31');
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run test
testReportGeneration();