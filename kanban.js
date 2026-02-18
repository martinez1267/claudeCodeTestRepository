// ============================================================
// MartinezTech Ticket Portal - Kanban JavaScript
// ============================================================
// Features:
//   - Real-time updates via Socket.io (instant when a customer submits)
//   - Drag-and-drop cards between columns
//   - Click card to open detail modal
//   - Update status, priority, add notes, delete tickets
//   - Search and filter
// ============================================================

// ---- State ----
let allTickets     = [];      // Master list of all tickets from server
let currentId      = null;    // Which ticket the modal is showing
let activeFilters  = { search: '', service: '', priority: '' };
let socket         = null;

// ---- Labels ----
const SERVICE_LABELS = {
    'pc-building': 'PC Build',
    '3d-printing': '3D Print',
    'it-services': 'IT Services',
    'other':       'Other'
};

const SERVICE_LABELS_FULL = {
    'pc-building': 'Custom PC Building',
    '3d-printing': '3D Printing Services',
    'it-services': 'IT Support Services',
    'other':       'Other'
};

const STATUS_LABELS = {
    'new':         'New Request',
    'in_progress': 'In Progress',
    'completed':   'Completed',
    'archived':    'Archived'
};

// ============================================================
// INIT
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    setupFilters();
    setupModal();
    setupDragDropColumns();
    setupSocketIO();
    fetchTickets();
});

// ============================================================
// SOCKET.IO - Real-time updates
// ============================================================

function setupSocketIO() {
    socket = io({ reconnectionAttempts: 10 });

    socket.on('connect', () => {
        setConnectionStatus(true);
    });

    socket.on('disconnect', () => {
        setConnectionStatus(false);
    });

    // New ticket arrived from the website contact form
    socket.on('ticket:created', (ticket) => {
        allTickets.unshift(ticket);
        renderBoard();
        showToast(`New request from ${ticket.name}!`, 'info');

        // Flash the card briefly to draw attention
        setTimeout(() => {
            const card = document.querySelector(`[data-ticket-id="${ticket.id}"]`);
            if (card) card.classList.add('new-card');
        }, 50);
    });

    // Ticket was updated (status, priority, note added)
    socket.on('ticket:updated', (ticket) => {
        const idx = allTickets.findIndex(t => t.id === ticket.id);
        if (idx >= 0) {
            allTickets[idx] = ticket;
        } else {
            allTickets.unshift(ticket);
        }
        renderBoard();

        // If this ticket is open in the modal, refresh it
        if (currentId === ticket.id) {
            populateModal(ticket);
        }
    });

    // Ticket was deleted
    socket.on('ticket:deleted', ({ id }) => {
        allTickets = allTickets.filter(t => t.id !== id);
        renderBoard();
        if (currentId === id) closeModal();
    });
}

function setConnectionStatus(connected) {
    const el   = document.getElementById('connectionStatus');
    const dot  = el.querySelector('.status-dot');
    const text = el.querySelector('.status-text');
    dot.className  = `status-dot ${connected ? 'connected' : 'disconnected'}`;
    text.textContent = connected ? 'Live' : 'Reconnecting...';
}

// ============================================================
// DATA - Fetch all tickets from the server
// ============================================================

async function fetchTickets() {
    try {
        const res = await fetch('/api/tickets');
        if (!res.ok) throw new Error('Server error');
        allTickets = await res.json();
        renderBoard();
    } catch (err) {
        // Server is likely not running
        document.getElementById('errorState').style.display = 'flex';
        document.querySelector('.kanban-board').style.display = 'none';
    }
}

// ============================================================
// RENDER - Build the board from current state
// ============================================================

function renderBoard() {
    const filtered = applyFilters(allTickets);
    const columns  = ['new', 'in_progress', 'completed', 'archived'];

    // Update stats (count non-archived for total)
    document.getElementById('statTotal').textContent      = allTickets.filter(t => t.status !== 'archived').length;
    document.getElementById('statNew').textContent        = allTickets.filter(t => t.status === 'new').length;
    document.getElementById('statInProgress').textContent = allTickets.filter(t => t.status === 'in_progress').length;
    document.getElementById('statCompleted').textContent  = allTickets.filter(t => t.status === 'completed').length;

    // Render each column
    columns.forEach(status => {
        const body  = document.getElementById(`cards-${status}`);
        const count = document.getElementById(`count-${status}`);
        const group = filtered.filter(t => t.status === status);

        count.textContent = group.length;
        body.innerHTML = '';
        group.forEach(ticket => body.appendChild(createCard(ticket)));
    });

    // Show empty state if no tickets at all
    const hasTickets = allTickets.length > 0;
    document.getElementById('emptyState').style.display  = hasTickets ? 'none' : 'flex';
    document.querySelector('.kanban-board').style.display = 'flex';
}

// ============================================================
// FILTERS
// ============================================================

function applyFilters(tickets) {
    const { search, service, priority } = activeFilters;
    return tickets.filter(t => {
        const q = search.toLowerCase();
        const matchesSearch = !q
            || t.name.toLowerCase().includes(q)
            || t.email.toLowerCase().includes(q)
            || t.message.toLowerCase().includes(q);
        const matchesService  = !service  || t.service  === service;
        const matchesPriority = !priority || t.priority === priority;
        return matchesSearch && matchesService && matchesPriority;
    });
}

function setupFilters() {
    document.getElementById('searchInput').addEventListener('input', e => {
        activeFilters.search = e.target.value;
        renderBoard();
    });
    document.getElementById('serviceFilter').addEventListener('change', e => {
        activeFilters.service = e.target.value;
        renderBoard();
    });
    document.getElementById('priorityFilter').addEventListener('change', e => {
        activeFilters.priority = e.target.value;
        renderBoard();
    });
}

// ============================================================
// TICKET CARDS
// ============================================================

function createCard(ticket) {
    const card = document.createElement('div');
    card.className = `ticket-card priority-${ticket.priority}`;
    card.dataset.ticketId = ticket.id;
    card.draggable = true;

    const serviceClass = `service-${ticket.service}`;
    const serviceLabel = SERVICE_LABELS[ticket.service] || ticket.service;
    const timeAgo      = getTimeAgo(new Date(ticket.created_at));
    const noteCount    = ticket.notes ? ticket.notes.length : 0;
    const preview      = ticket.message.length > 80
        ? ticket.message.substring(0, 80) + '...'
        : ticket.message;

    card.innerHTML = `
        <div class="card-header">
            <span class="service-badge ${serviceClass}">${serviceLabel}</span>
            <span class="priority-badge priority-${ticket.priority}">${ticket.priority}</span>
        </div>
        <div class="card-name">${escHtml(ticket.name)}</div>
        <div class="card-message">${escHtml(preview)}</div>
        <div class="card-footer">
            <span class="card-time"><i class="fas fa-clock"></i> ${timeAgo}</span>
            ${noteCount > 0 ? `<span class="card-notes"><i class="fas fa-comment"></i> ${noteCount}</span>` : ''}
        </div>
    `;

    // Open modal on click
    card.addEventListener('click', () => openModal(ticket));

    // Drag-and-drop
    card.addEventListener('dragstart', e => {
        e.dataTransfer.setData('ticketId', ticket.id);
        e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => card.classList.add('dragging'), 0);
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));

    return card;
}

// ============================================================
// DRAG AND DROP - Column drop zones
// ============================================================

function setupDragDropColumns() {
    document.querySelectorAll('.column-body').forEach(body => {
        const column = body.closest('.kanban-column');

        body.addEventListener('dragover', e => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            column.classList.add('drag-over');
        });

        body.addEventListener('dragleave', e => {
            // Only remove if leaving the column entirely
            if (!column.contains(e.relatedTarget)) {
                column.classList.remove('drag-over');
            }
        });

        body.addEventListener('drop', async e => {
            e.preventDefault();
            column.classList.remove('drag-over');
            const ticketId = e.dataTransfer.getData('ticketId');
            const newStatus = column.dataset.status;
            if (ticketId) {
                await patchTicket(ticketId, { status: newStatus });
            }
        });
    });
}

// ============================================================
// MODAL
// ============================================================

function setupModal() {
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', e => {
        if (e.target === document.getElementById('modalOverlay')) closeModal();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && currentId !== null) closeModal();
    });
}

function openModal(ticket) {
    currentId = ticket.id;
    document.getElementById('modalOverlay').classList.add('active');
    populateModal(ticket);
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    currentId = null;
}

function populateModal(ticket) {
    document.getElementById('modalTitle').textContent = `Ticket #${ticket.id} — ${ticket.name}`;

    const notes = ticket.notes || [];
    const notesHtml = notes.length > 0
        ? notes.map(n => `
            <div class="note-item">
                <div class="note-text">${escHtml(n.note)}</div>
                <div class="note-time">${new Date(n.created_at).toLocaleString()}</div>
            </div>
        `).join('')
        : '<p class="no-notes">No notes yet. Add one below.</p>';

    document.getElementById('modalBody').innerHTML = `

        <!-- Customer info -->
        <div class="modal-section">
            <h3><i class="fas fa-user"></i> Customer Info</h3>
            <div class="info-grid">
                <div class="info-item">
                    <label>Name</label>
                    <value>${escHtml(ticket.name)}</value>
                </div>
                <div class="info-item">
                    <label>Email</label>
                    <value><a href="mailto:${escHtml(ticket.email)}">${escHtml(ticket.email)}</a></value>
                </div>
                ${ticket.phone ? `
                <div class="info-item">
                    <label>Phone</label>
                    <value><a href="tel:${escHtml(ticket.phone)}">${escHtml(ticket.phone)}</a></value>
                </div>` : ''}
                <div class="info-item">
                    <label>Service</label>
                    <value>${SERVICE_LABELS_FULL[ticket.service] || ticket.service}</value>
                </div>
                <div class="info-item">
                    <label>Submitted</label>
                    <value>${new Date(ticket.created_at).toLocaleString()}</value>
                </div>
                <div class="info-item">
                    <label>Last Updated</label>
                    <value>${new Date(ticket.updated_at).toLocaleString()}</value>
                </div>
            </div>
        </div>

        <!-- Customer message -->
        <div class="modal-section">
            <h3><i class="fas fa-comment-dots"></i> Request</h3>
            <div class="message-box">${escHtml(ticket.message)}</div>
        </div>

        <!-- Status and priority controls -->
        <div class="modal-section controls-section">
            <div class="control-group">
                <label>Status</label>
                <select id="modalStatusSelect">
                    <option value="new"         ${ticket.status === 'new'         ? 'selected' : ''}>New Request</option>
                    <option value="in_progress" ${ticket.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                    <option value="completed"   ${ticket.status === 'completed'   ? 'selected' : ''}>Completed</option>
                    <option value="archived"    ${ticket.status === 'archived'    ? 'selected' : ''}>Archived</option>
                </select>
            </div>
            <div class="control-group">
                <label>Priority</label>
                <select id="modalPrioritySelect">
                    <option value="low"    ${ticket.priority === 'low'    ? 'selected' : ''}>Low</option>
                    <option value="normal" ${ticket.priority === 'normal' ? 'selected' : ''}>Normal</option>
                    <option value="high"   ${ticket.priority === 'high'   ? 'selected' : ''}>High</option>
                    <option value="urgent" ${ticket.priority === 'urgent' ? 'selected' : ''}>Urgent</option>
                </select>
            </div>
        </div>

        <!-- Notes -->
        <div class="modal-section">
            <h3><i class="fas fa-sticky-note"></i> Notes</h3>
            <div class="notes-list">${notesHtml}</div>
            <div class="add-note-form">
                <textarea id="noteInput" placeholder="Add a note about this ticket..."></textarea>
                <button class="btn-add-note" id="addNoteBtn">
                    <i class="fas fa-plus"></i> Add
                </button>
            </div>
        </div>

        <!-- Delete -->
        <div class="modal-actions">
            <button class="btn-delete" id="deleteBtn">
                <i class="fas fa-trash"></i> Delete Ticket
            </button>
        </div>
    `;

    // Wire up controls
    document.getElementById('modalStatusSelect').addEventListener('change', async e => {
        await patchTicket(ticket.id, { status: e.target.value });
        showToast('Status updated', 'success');
    });

    document.getElementById('modalPrioritySelect').addEventListener('change', async e => {
        await patchTicket(ticket.id, { priority: e.target.value });
        showToast('Priority updated', 'success');
    });

    document.getElementById('addNoteBtn').addEventListener('click', () => {
        handleAddNote(ticket.id);
    });

    document.getElementById('noteInput').addEventListener('keydown', e => {
        // Ctrl+Enter to submit note
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            handleAddNote(ticket.id);
        }
    });

    document.getElementById('deleteBtn').addEventListener('click', () => {
        handleDelete(ticket.id);
    });
}

// ============================================================
// API CALLS
// ============================================================

async function patchTicket(id, fields) {
    try {
        const res = await fetch(`/api/tickets/${id}`, {
            method:  'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(fields)
        });
        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || 'Update failed', 'error');
        }
        // Socket.io will handle the UI update automatically
    } catch (err) {
        showToast('Network error - could not update ticket', 'error');
    }
}

async function handleAddNote(id) {
    const input = document.getElementById('noteInput');
    const note  = input.value.trim();
    if (!note) return;

    try {
        const res = await fetch(`/api/tickets/${id}/notes`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ note })
        });
        if (res.ok) {
            input.value = '';
            showToast('Note added', 'success');
            // Socket.io triggers modal refresh automatically
        } else {
            const err = await res.json();
            showToast(err.error || 'Could not add note', 'error');
        }
    } catch (err) {
        showToast('Network error - could not add note', 'error');
    }
}

async function handleDelete(id) {
    if (!confirm('Delete this ticket? This cannot be undone.')) return;
    try {
        const res = await fetch(`/api/tickets/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Ticket deleted', 'success');
            // Socket.io closes modal and updates board
        } else {
            showToast('Could not delete ticket', 'error');
        }
    } catch (err) {
        showToast('Network error - could not delete ticket', 'error');
    }
}

// ============================================================
// UTILITIES
// ============================================================

// Safely escape user content to prevent XSS
function escHtml(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str || ''));
    return d.innerHTML;
}

// Human-readable time difference
function getTimeAgo(date) {
    const diff    = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours   = Math.floor(diff / 3600000);
    const days    = Math.floor(diff / 86400000);

    if (minutes < 1)  return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours   < 24) return `${hours}h ago`;
    if (days    <  7) return `${days}d ago`;
    return date.toLocaleDateString();
}

// Toast notification
let toastTimer = null;
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.className   = `toast ${type} show`;
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}
