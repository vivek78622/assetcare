const functions = require('firebase-functions');
const admin = require('firebase-admin');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');

admin.initializeApp();
const db = admin.firestore();
const storage = admin.storage();

// Generate Report Function
exports.generateReport = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  const { companyId, startDate, endDate, format = 'excel' } = data;
  
  // Role check - only managers can generate reports
  const userDoc = await db.collection('users').doc(context.auth.uid).get();
  const userData = userDoc.data();
  
  if (!userData || userData.role !== 'manager' || userData.companyId !== companyId) {
    throw new functions.https.HttpsError('permission-denied', 'Manager access required');
  }

  try {
    // Query tasks in date range
    const tasksQuery = await db
      .collection('companies')
      .doc(companyId)
      .collection('tasks')
      .where('createdAt', '>=', new Date(startDate))
      .where('createdAt', '<=', new Date(endDate))
      .get();

    const tasks = tasksQuery.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Calculate stats
    const stats = {
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'completed').length,
      pending: tasks.filter(t => t.status === 'pending').length,
      overdue: tasks.filter(t => t.status === 'overdue').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length
    };

    // Generate file
    let fileBuffer, fileName, contentType;
    
    if (format === 'excel') {
      const result = await generateExcel(tasks, stats);
      fileBuffer = result.buffer;
      fileName = `report_${companyId}_${Date.now()}.xlsx`;
      contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    } else {
      const result = await generatePDF(tasks, stats);
      fileBuffer = result.buffer;
      fileName = `report_${companyId}_${Date.now()}.pdf`;
      contentType = 'application/pdf';
    }

    // Upload to Storage
    const bucket = storage.bucket();
    const file = bucket.file(`reports/${fileName}`);
    
    await file.save(fileBuffer, {
      metadata: { contentType },
      public: false
    });

    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Save report metadata
    const reportData = {
      companyId,
      generatedBy: context.auth.uid,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      format,
      fileName,
      fileUrl: url,
      stats,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const reportRef = await db
      .collection('companies')
      .doc(companyId)
      .collection('reports')
      .add(reportData);

    return {
      reportId: reportRef.id,
      stats,
      downloadUrl: url,
      fileName
    };

  } catch (error) {
    console.error('Report generation error:', error);
    throw new functions.https.HttpsError('internal', 'Failed to generate report');
  }
});

// Get Task History (Role-based)
exports.getTaskHistory = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  const { companyId, workerId } = data;
  
  const userDoc = await db.collection('users').doc(context.auth.uid).get();
  const userData = userDoc.data();
  
  if (!userData || userData.companyId !== companyId) {
    throw new functions.https.HttpsError('permission-denied', 'Access denied');
  }

  let query = db.collection('companies').doc(companyId).collection('tasks');
  
  // Workers can only see their own tasks
  if (userData.role === 'worker') {
    query = query.where('assignedTo', '==', context.auth.uid);
  } else if (workerId) {
    // Managers can filter by specific worker
    query = query.where('assignedTo', '==', workerId);
  }

  const snapshot = await query.orderBy('createdAt', 'desc').limit(100).get();
  const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  return { tasks };
});

// Scheduled Reports
exports.generateWeeklyReports = functions.pubsub.schedule('0 9 * * 1').onRun(async () => {
  const companiesSnapshot = await db.collection('companies').get();
  
  for (const companyDoc of companiesSnapshot.docs) {
    const companyId = companyDoc.id;
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    try {
      // Get company managers
      const managersSnapshot = await db.collection('users')
        .where('companyId', '==', companyId)
        .where('role', '==', 'manager')
        .get();

      if (managersSnapshot.empty) continue;

      // Generate report for each manager
      for (const managerDoc of managersSnapshot.docs) {
        const managerData = managerDoc.data();
        
        // Generate report (reuse logic)
        const tasks = await getTasksInRange(companyId, startDate, endDate);
        const stats = calculateStats(tasks);
        const { buffer, fileName } = await generateExcel(tasks, stats);
        
        // Upload and save
        const fileUrl = await uploadReport(buffer, fileName);
        await saveReportMetadata(companyId, managerDoc.id, startDate, endDate, stats, fileUrl, fileName);
        
        // Send email
        await sendReportEmail(managerData.email, fileName, fileUrl, stats);
      }
    } catch (error) {
      console.error(`Weekly report failed for company ${companyId}:`, error);
    }
  }
});

// Helper Functions
async function generateExcel(tasks, stats) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Tasks Report');

  // Headers
  worksheet.columns = [
    { header: 'Task ID', key: 'id', width: 15 },
    { header: 'Title', key: 'title', width: 30 },
    { header: 'Equipment', key: 'equipment', width: 20 },
    { header: 'Assigned To', key: 'assignedTo', width: 20 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Priority', key: 'priority', width: 15 },
    { header: 'Due Date', key: 'dueDate', width: 15 },
    { header: 'Completed Date', key: 'completedDate', width: 15 }
  ];

  // Add stats summary
  worksheet.addRow([]);
  worksheet.addRow(['SUMMARY']);
  worksheet.addRow(['Total Tasks', stats.total]);
  worksheet.addRow(['Completed', stats.completed]);
  worksheet.addRow(['Pending', stats.pending]);
  worksheet.addRow(['Overdue', stats.overdue]);
  worksheet.addRow([]);

  // Add tasks data
  tasks.forEach(task => {
    worksheet.addRow({
      id: task.id,
      title: task.title || task.taskName,
      equipment: task.equipment,
      assignedTo: task.assignedToName || task.assignedTo,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.toDate?.()?.toLocaleDateString() || '',
      completedDate: task.completedDate?.toDate?.()?.toLocaleDateString() || ''
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return { buffer };
}

async function generatePDF(tasks, stats) {
  const doc = new PDFDocument();
  const buffers = [];
  
  doc.on('data', buffers.push.bind(buffers));
  
  return new Promise((resolve) => {
    doc.on('end', () => {
      const buffer = Buffer.concat(buffers);
      resolve({ buffer });
    });

    // PDF Content
    doc.fontSize(20).text('Tasks Report', 50, 50);
    doc.fontSize(12);
    
    // Stats
    doc.text(`Total Tasks: ${stats.total}`, 50, 100);
    doc.text(`Completed: ${stats.completed}`, 50, 120);
    doc.text(`Pending: ${stats.pending}`, 50, 140);
    doc.text(`Overdue: ${stats.overdue}`, 50, 160);
    
    // Tasks table
    let y = 200;
    tasks.slice(0, 20).forEach(task => { // Limit for PDF
      doc.text(`${task.title || task.taskName} - ${task.status}`, 50, y);
      y += 20;
    });

    doc.end();
  });
}

async function getTasksInRange(companyId, startDate, endDate) {
  const snapshot = await db
    .collection('companies')
    .doc(companyId)
    .collection('tasks')
    .where('createdAt', '>=', startDate)
    .where('createdAt', '<=', endDate)
    .get();
  
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

function calculateStats(tasks) {
  return {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    overdue: tasks.filter(t => t.status === 'overdue').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length
  };
}

async function uploadReport(buffer, fileName) {
  const bucket = storage.bucket();
  const file = bucket.file(`reports/${fileName}`);
  
  await file.save(buffer, {
    metadata: { contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
  });

  const [url] = await file.getSignedUrl({
    action: 'read',
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000
  });

  return url;
}

async function saveReportMetadata(companyId, managerId, startDate, endDate, stats, fileUrl, fileName) {
  await db.collection('companies').doc(companyId).collection('reports').add({
    generatedBy: managerId,
    startDate,
    endDate,
    stats,
    fileUrl,
    fileName,
    type: 'weekly_auto',
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
}

async function sendReportEmail(email, fileName, fileUrl, stats) {
  const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: functions.config().email.user,
      pass: functions.config().email.pass
    }
  });

  await transporter.sendMail({
    from: functions.config().email.user,
    to: email,
    subject: 'Weekly Tasks Report',
    html: `
      <h2>Weekly Tasks Report</h2>
      <p>Your weekly tasks report is ready:</p>
      <ul>
        <li>Total Tasks: ${stats.total}</li>
        <li>Completed: ${stats.completed}</li>
        <li>Pending: ${stats.pending}</li>
        <li>Overdue: ${stats.overdue}</li>
      </ul>
      <p><a href="${fileUrl}">Download Report</a></p>
    `
  });
}