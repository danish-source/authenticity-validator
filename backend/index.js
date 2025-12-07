const express = require('express');
const admin = require('firebase-admin');

// Initialize Firebase Admin with environment variables or service account file
let serviceAccount;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  // For production (Render) - use environment variable
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  // For local development - use file
  serviceAccount = require('./firebase-adminsdk.json');
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Enable CORS for frontend
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin) || !origin) {
    res.header('Access-Control-Allow-Origin', origin || '*');
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.get('/', (req, res) => {
  res.send('Hello from the backend!');
});

// CREATE - Add data to Firestore
app.post('/data', async (req, res) => {
  try {
    const { collection, document, data } = req.body;
    if (!collection || !data) {
      return res.status(400).send({ message: 'Collection and data are required.' });
    }

    let docRef;
    if (document) {
      docRef = db.collection(collection).doc(document);
    } else {
      docRef = db.collection(collection).doc();
    }

    const dataWithTimestamp = {
      ...data,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await docRef.set(dataWithTimestamp);
    res.status(201).send({ message: 'Data added successfully', id: docRef.id });
  } catch (error) {
    res.status(500).send({ message: 'Error adding data', error: error.message });
  }
});

// READ - Get all data from a collection
app.get('/data/:collectionName', async (req, res) => {
  try {
    const collectionName = req.params.collectionName;
    const { limit, orderBy, where } = req.query;
    
    let query = db.collection(collectionName);
    
    // Add where clause if provided
    if (where) {
      const whereParams = JSON.parse(where);
      query = query.where(whereParams.field, whereParams.operator, whereParams.value);
    }
    
    // Add ordering if provided
    if (orderBy) {
      const orderParams = JSON.parse(orderBy);
      query = query.orderBy(orderParams.field, orderParams.direction || 'asc');
    }
    
    // Add limit if provided
    if (limit) {
      query = query.limit(parseInt(limit));
    }
    
    const snapshot = await query.get();
    const data = [];
    snapshot.forEach(doc => {
      data.push({ id: doc.id, ...doc.data() });
    });
    res.status(200).send(data);
  } catch (error) {
    res.status(500).send({ message: 'Error fetching data', error: error.message });
  }
});

// READ - Get a specific document
app.get('/data/:collectionName/:documentId', async (req, res) => {
  try {
    const { collectionName, documentId } = req.params;
    const doc = await db.collection(collectionName).doc(documentId).get();
    
    if (!doc.exists) {
      return res.status(404).send({ message: 'Document not found' });
    }
    
    res.status(200).send({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).send({ message: 'Error fetching document', error: error.message });
  }
});

// UPDATE - Update a document
app.put('/data/:collectionName/:documentId', async (req, res) => {
  try {
    const { collectionName, documentId } = req.params;
    const data = req.body;
    
    if (!data || Object.keys(data).length === 0) {
      return res.status(400).send({ message: 'Data is required for update' });
    }
    
    const updateData = {
      ...data,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    await db.collection(collectionName).doc(documentId).update(updateData);
    res.status(200).send({ message: 'Document updated successfully', id: documentId });
  } catch (error) {
    res.status(500).send({ message: 'Error updating document', error: error.message });
  }
});

// DELETE - Delete a document
app.delete('/data/:collectionName/:documentId', async (req, res) => {
  try {
    const { collectionName, documentId } = req.params;
    await db.collection(collectionName).doc(documentId).delete();
    res.status(200).send({ message: 'Document deleted successfully', id: documentId });
  } catch (error) {
    res.status(500).send({ message: 'Error deleting document', error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
