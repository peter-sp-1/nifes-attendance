import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'fellowship_data.json');

// Helper to generate 24-character hex ID (similar to Mongo ObjectId)
function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

// Initial seed data so testing has instant fellowship records
const DEFAULT_DATA = () => {
  const defaultSessionId = '650e1f7a9c8b4e2a1d000001';
  const member1Id = '650e1f7a9c8b4e2a1d000002';
  const member2Id = '650e1f7a9c8b4e2a1d000003';
  const member3Id = '650e1f7a9c8b4e2a1d000004';

  return {
    sessions: [
      {
        _id: defaultSessionId,
        name: 'Sunday Fellowship Encounter',
        date: new Date().toISOString(),
        is_active: true,
        qrData: `http://localhost:3000/attend/${defaultSessionId}`,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    members: [
      {
        _id: member1Id,
        name: 'Brother Emmanuel Adebayo',
        email: 'emmanuel.adebayo@nifes.org',
        phone: '08012345678',
        address: 'Hall 4, Block B Room 12',
        memberCode: 'M-1001',
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString()
      },
      {
        _id: member2Id,
        name: 'Sister Grace Okafor',
        email: 'grace.okafor@nifes.org',
        phone: '08098765432',
        address: 'Queen Amina Hall, Room 204',
        memberCode: 'M-1002',
        createdAt: new Date(Date.now() - 86400000 * 20).toISOString()
      },
      {
        _id: member3Id,
        name: 'Brother David Danladi',
        email: 'david.danladi@nifes.org',
        phone: '08133445566',
        address: 'Off-Campus, Victory Lodge #4',
        memberCode: 'M-1003',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
      }
    ],
    attendanceRecords: [
      {
        _id: '650e1f7a9c8b4e2a1d000005',
        sessionId: defaultSessionId,
        memberId: member1Id,
        status: 'present',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        createdAt: new Date(Date.now() - 1800000).toISOString()
      },
      {
        _id: '650e1f7a9c8b4e2a1d000006',
        sessionId: defaultSessionId,
        memberId: member2Id,
        status: 'present',
        timestamp: new Date(Date.now() - 1200000).toISOString(),
        createdAt: new Date(Date.now() - 1200000).toISOString()
      }
    ]
  };
};

class LocalStore {
  constructor() {
    this.ensureDataFile();
  }

  ensureDataFile() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const initial = DEFAULT_DATA();
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    }
  }

  read() {
    try {
      this.ensureDataFile();
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      console.error('Error reading local database file:', err);
      return DEFAULT_DATA();
    }
  }

  write(data) {
    try {
      this.ensureDataFile();
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing to local database file:', err);
    }
  }

  // Sessions
  getActiveSession() {
    const data = this.read();
    return data.sessions.find(s => s.is_active) || null;
  }

  getAllSessions() {
    const data = this.read();
    return [...data.sessions].reverse();
  }

  getSessionById(id) {
    const data = this.read();
    return data.sessions.find(s => s._id === id) || null;
  }

  async createSession(name, frontendUrl = 'http://localhost:3000') {
    const data = this.read();
    // Deactivate previous
    data.sessions.forEach(s => { s.is_active = false; });

    const newId = generateId();
    const qrData = `${frontendUrl}/attend/${newId}`;
    const qrCodeImage = await QRCode.toDataURL(qrData);

    const newSession = {
      _id: newId,
      name,
      date: new Date().toISOString(),
      qrData,
      is_active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.sessions.push(newSession);
    this.write(data);

    return { ...newSession, qrCodeImage };
  }

  // Members
  getAllMembers() {
    const data = this.read();
    return [...data.members].reverse();
  }

  createMember({ name, email, phone, address }) {
    const data = this.read();
    const newMember = {
      _id: generateId(),
      name,
      email: email || '',
      phone: phone || '',
      address: address || '',
      memberCode: `M-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString()
    };

    data.members.push(newMember);
    this.write(data);
    return newMember;
  }

  deleteMember(id) {
    const data = this.read();
    const memberIndex = data.members.findIndex(m => m._id === id);
    if (memberIndex === -1) return false;

    data.members.splice(memberIndex, 1);
    data.attendanceRecords = data.attendanceRecords.filter(a => a.memberId !== id);
    this.write(data);
    return true;
  }

  // Attendance Records
  getCurrentAttendance() {
    const data = this.read();
    return data.attendanceRecords.map(rec => {
      const member = data.members.find(m => m._id === (typeof rec.memberId === 'object' ? rec.memberId?._id : rec.memberId));
      const session = data.sessions.find(s => s._id === (typeof rec.sessionId === 'object' ? rec.sessionId?._id : rec.sessionId));
      return {
        ...rec,
        memberId: member || { _id: rec.memberId, name: 'Unknown Member' },
        sessionId: session || { _id: rec.sessionId, name: 'Unknown Session' }
      };
    }).reverse();
  }

  recordScan({ name, phone, email, address, sessionId }) {
    const data = this.read();
    let member = data.members.find(m => (phone && m.phone === phone) || (email && m.email === email));
    let isNew = false;

    if (!member) {
      isNew = true;
      member = {
        _id: generateId(),
        name: name || 'New Member',
        phone: phone || '',
        email: email || '',
        address: address || '',
        memberCode: `M-${Date.now().toString().slice(-4)}`,
        createdAt: new Date().toISOString()
      };
      data.members.push(member);
    }

    const alreadyMarked = data.attendanceRecords.find(
      r => (r.sessionId === sessionId || r.sessionId?._id === sessionId) &&
           (r.memberId === member._id || r.memberId?._id === member._id)
    );

    if (alreadyMarked) {
      return {
        message: 'Attendance already recorded for this session',
        member,
        alreadyMarked: true
      };
    }

    const attendance = {
      _id: generateId(),
      sessionId,
      memberId: member._id,
      status: 'present',
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    data.attendanceRecords.push(attendance);
    this.write(data);

    return {
      message: isNew ? 'New member registered and marked present' : 'Attendance recorded',
      member,
      attendance,
      isNew
    };
  }

  markAttendance({ sessionId, email, name, phone }) {
    const data = this.read();
    let member = data.members.find(m => (email && m.email === email) || (phone && m.phone === phone));

    if (!member) {
      member = {
        _id: generateId(),
        name: name || email.split('@')[0],
        email: email || '',
        phone: phone || '',
        memberCode: `M-${Date.now().toString().slice(-4)}`,
        createdAt: new Date().toISOString()
      };
      data.members.push(member);
    }

    const existingRecord = data.attendanceRecords.find(
      r => (r.sessionId === sessionId || r.sessionId?._id === sessionId) &&
           (r.memberId === member._id || r.memberId?._id === member._id)
    );

    if (existingRecord) {
      return { message: 'Already marked present', member };
    }

    const attendance = {
      _id: generateId(),
      sessionId,
      memberId: member._id,
      status: 'present',
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    data.attendanceRecords.push(attendance);
    this.write(data);

    return { message: 'Attendance marked', member, attendance };
  }
}

export const localStore = new LocalStore();
