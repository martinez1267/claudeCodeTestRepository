// ============================================================
// MartinezTech CRM - Backend Server
// ============================================================
// What this does:
//   1. Serves your website and kanban board as a web app
//   2. Saves customer contact form submissions to a database
//   3. Sends you an SMS when a new request comes in (via Twilio)
//   4. Pushes real-time updates to your kanban board (via Socket.io)
//   5. Provides a REST API to manage tickets
// ============================================================

require('dotenv').config();

const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const Database   = require('better-sqlite3');
const twilio     = require('twilio');
const cors       = require('cors');
const path       = require('path');

// ============================================================
// APP SETUP
// ============================================================

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));  // Serve index.html, kanban.html, etc.

// ============================================================
// DATABASE SETUP (SQLite - stored in tickets.db)
// ============================================================

const db = new Database(path.join(__dirname, 'tickets.db'));

// Create tables if they don't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
        id          INTEGER  PRIMARY KEY AUTOINCREMENT,
        name        TEXT     NOT NULL,
        email       TEXT     NOT NULL,
        phone       TEXT     DEFAULT '',
        service     TEXT     NOT NULL,
        message     TEXT     NOT NULL,
        status      TEXT     DEFAULT 'new',
        priority    TEXT     DEFAULT 'normal',
        created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ticket_notes (
        id          INTEGER  PRIMARY KEY AUTOINCREMENT,
        ticket_id   INTEGER  NOT NULL,
        note        TEXT     NOT NULL,
        created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
    );
`);

// Prepared statements for performance
const getTickets   = db.prepare('SELECT * FROM tickets ORDER BY created_at DESC');
const getTicket    = db.prepare('SELECT * FROM tickets WHERE id = ?');
const getNotes     = db.prepare('SELECT * FROM ticket_notes WHERE ticket_id = ? ORDER BY created_at ASC');
const insertTicket = db.prepare('INSERT INTO tickets (name, email, phone, service, message) VALUES (?, ?, ?, ?, ?)');
const insertNote   = db.prepare('INSERT INTO ticket_notes (ticket_id, note) VALUES (?, ?)');

// Helper: attach notes array to a ticket
function withNotes(ticket) {
    if (!ticket) return null;
    return { ...ticket, notes: getNotes.all(ticket.id) };
}

// ============================================================
// TWILIO SMS SETUP
// ============================================================

let twilioClient = null;

if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_ACCOUNT_SID !== 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    console.log('[SMS] Twilio configured - SMS alerts are active');
} else {
    console.log('[SMS] Twilio not configured - add credentials to .env to enable SMS');
}

async function sendOwnerSMS(text) {
    if (!twilioClient) return;
    try {
        await twilioClient.messages.create({
            body: text,
            from: process.env.TWILIO_PHONE_NUMBER,
            to:   process.env.OWNER_PHONE_NUMBER
        });
        console.log('[SMS] Sent successfully');
    } catch (err) {
        console.error('[SMS] Error:', err.message);
    }
}

// ============================================================
// API ROUTES
// ============================================================

// ------ GET /api/tickets  (list all tickets with notes) ------
app.get('/api/tickets', (req, res) => {
    const tickets = getTickets.all().map(withNotes);
    res.json(tickets);
});

// ------ POST /api/tickets  (create new ticket + SMS alert) ------
app.post('/api/tickets', async (req, res) => {
    const { name, email, phone, service, message } = req.body;

    // Validate required fields
    if (!name || !email || !service || !message) {
        return res.status(400).json({ error: 'name, email, service, and message are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email address' });
    }

    const validServices = ['pc-building', '3d-printing', 'it-services', 'other'];
    if (!validServices.includes(service)) {
        return res.status(400).json({ error: 'Invalid service type' });
    }

    // Save to database
    const result = insertTicket.run(
        name.trim(),
        email.trim().toLowerCase(),
        (phone || '').trim(),
        service,
        message.trim()
    );

    const ticket = withNotes(getTicket.get(result.lastInsertRowid));

    // Push to any open kanban boards immediately
    io.emit('ticket:created', ticket);

    // Build SMS message
    const serviceLabels = {
        'pc-building': 'Custom PC Build',
        '3d-printing': '3D Printing',
        'it-services': 'IT Services',
        'other':       'Other'
    };
    const serviceLabel   = serviceLabels[service] || service;
    const dashboardUrl   = process.env.DASHBOARD_URL || `http://localhost:${process.env.PORT || 3000}/kanban.html`;
    const preview        = message.length > 120 ? message.substring(0, 120) + '...' : message;

    await sendOwnerSMS(
        `New ${serviceLabel} request!\n` +
        `From: ${name}\n` +
        `Email: ${email}\n` +
        (phone ? `Phone: ${phone}\n` : '') +
        `\n"${preview}"\n` +
        `\nView ticket: ${dashboardUrl}`
    );

    res.status(201).json(ticket);
});

// ------ PATCH /api/tickets/:id  (update status or priority) ------
app.patch('/api/tickets/:id', (req, res) => {
    const { id } = req.params;
    const { status, priority } = req.body;

    const validStatuses   = ['new', 'in_progress', 'completed', 'archived'];
    const validPriorities = ['low', 'normal', 'high', 'urgent'];

    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status. Use: new, in_progress, completed, archived' });
    }
    if (priority && !validPriorities.includes(priority)) {
        return res.status(400).json({ error: 'Invalid priority. Use: low, normal, high, urgent' });
    }
    if (!status && !priority) {
        return res.status(400).json({ error: 'Provide status or priority to update' });
    }

    const existing = getTicket.get(id);
    if (!existing) return res.status(404).json({ error: 'Ticket not found' });

    const updates = ['updated_at = CURRENT_TIMESTAMP'];
    const values  = [];
    if (status)   { updates.push('status = ?');   values.push(status);   }
    if (priority) { updates.push('priority = ?'); values.push(priority); }
    values.push(id);

    db.prepare(`UPDATE tickets SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    const ticket = withNotes(getTicket.get(id));
    io.emit('ticket:updated', ticket);
    res.json(ticket);
});

// ------ POST /api/tickets/:id/notes  (add a note to a ticket) ------
app.post('/api/tickets/:id/notes', (req, res) => {
    const { id }   = req.params;
    const { note } = req.body;

    if (!note || !note.trim()) {
        return res.status(400).json({ error: 'Note text is required' });
    }

    const existing = getTicket.get(id);
    if (!existing) return res.status(404).json({ error: 'Ticket not found' });

    const result  = insertNote.run(id, note.trim());
    const newNote = db.prepare('SELECT * FROM ticket_notes WHERE id = ?').get(result.lastInsertRowid);

    db.prepare('UPDATE tickets SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);

    const ticket = withNotes(getTicket.get(id));
    io.emit('ticket:updated', ticket);

    res.status(201).json(newNote);
});

// ------ DELETE /api/tickets/:id  (delete a ticket and its notes) ------
app.delete('/api/tickets/:id', (req, res) => {
    const { id } = req.params;

    const existing = getTicket.get(id);
    if (!existing) return res.status(404).json({ error: 'Ticket not found' });

    db.prepare('DELETE FROM ticket_notes WHERE ticket_id = ?').run(id);
    db.prepare('DELETE FROM tickets WHERE id = ?').run(id);

    io.emit('ticket:deleted', { id: parseInt(id) });
    res.json({ success: true });
});

// ============================================================
// SOCKET.IO  (real-time connection tracking)
// ============================================================

io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);
    socket.on('disconnect', () => {
        console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
});

// ============================================================
// START SERVER
// ============================================================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log('\n========================================');
    console.log('  MartinezTech CRM Server');
    console.log('========================================');
    console.log(`  Website:       http://localhost:${PORT}`);
    console.log(`  Ticket Portal: http://localhost:${PORT}/kanban.html`);
    console.log(`  API:           http://localhost:${PORT}/api/tickets`);
    console.log('========================================\n');
});
