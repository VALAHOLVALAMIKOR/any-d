const messagesList = document.getElementById('messages-list');
const ticketsList = document.getElementById('tickets-list');
const modal = document.getElementById('reply-modal');
const closeModalBtn = document.querySelector('.close-btn');
const replyForm = document.getElementById('reply-form');
const replyEmailInput = document.getElementById('reply-email');
const replyMessageIdInput = document.getElementById('reply-message-id');
const replyMessageTextarea = document.getElementById('reply-message');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
const searchInput = document.getElementById('ticket-search');
const filterSelect = document.getElementById('ticket-filter');
const sortSelect = document.getElementById('ticket-sort');

let allTickets = [];

const escapeHtml = (value) => {
    if (!value) return "";
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
};

const showToast = (message, isError = false) => {
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'error' : 'success'}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => toast.remove(), 3000);
};

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = document.getElementById(`tab-${btn.dataset.tab}`);
        if (target) target.classList.add('active');
    });
});

function loadMessages() {
    if (!messagesList) return;
    fetch('/admin/messages')
        .then(res => {
            if (!res.ok) { window.location.href = '/admin/login.html'; return; }
            return res.json();
        })
        .then(messages => {
            messagesList.innerHTML = '';
            if (!messages || messages.length === 0) {
                messagesList.innerHTML = '<p>Nincsenek új üzenetek.</p>';
                return;
            }
            messages.reverse().forEach(msg => {
                const card = document.createElement('div');
                card.className = 'card message-card';
                card.dataset.id = msg.id;
                card.innerHTML = `
                    <h3>${escapeHtml(msg.name)}</h3>
                    <p class="status-label">${escapeHtml(msg.email)}</p>
                    <p>${escapeHtml(msg.message)}</p>
                    <small>${new Date(msg.timestamp).toLocaleString('hu-HU')}</small>
                    <div class="message-actions">
                        <button class="btn btn-ghost reply">Válasz</button>
                        <button class="btn btn-ghost delete">Törlés</button>
                    </div>
                `;
                messagesList.appendChild(card);
            });
        });
}

function loadTickets() {
    if (!ticketsList) return;
    ticketsList.innerHTML = '<p>Betöltés...</p>';
    fetch('/admin/tickets')
        .then(res => {
            if (!res.ok) { window.location.href = '/admin/login.html'; return; }
            return res.json();
        })
        .then(tickets => {
            allTickets = tickets || [];
            renderTickets();
        });
}

function renderTickets() {
    if (!ticketsList) return;
    const search = (searchInput?.value || '').toLowerCase();
    const statusFilter = filterSelect?.value || '';
    const sort = sortSelect?.value || 'newest';

    let filtered = allTickets.filter(ticket => {
        const haystack = `${ticket.code} ${ticket.name} ${ticket.email}`.toLowerCase();
        const matchSearch = !search || haystack.includes(search);
        const matchStatus = !statusFilter || ticket.status === statusFilter;
        return matchSearch && matchStatus;
    });

    filtered.sort((a, b) => {
        const aTime = new Date(a.createdAt).getTime();
        const bTime = new Date(b.createdAt).getTime();
        return sort === 'oldest' ? aTime - bTime : bTime - aTime;
    });

    ticketsList.innerHTML = '';
    if (filtered.length === 0) {
        ticketsList.innerHTML = '<p>Nincsenek hibajegyek.</p>';
        return;
    }

    filtered.forEach(ticket => {
        const card = document.createElement('div');
        card.className = 'card ticket-card';
        card.dataset.code = ticket.code;
        card.dataset.status = ticket.status;
        card.innerHTML = `
            <div class="ticket-header">
                <h3>${escapeHtml(ticket.code)}</h3>
                <span class="badge">${escapeHtml(ticket.status)}</span>
            </div>
            <p class="status-label">${escapeHtml(ticket.name)} • ${escapeHtml(ticket.email)}</p>
            <p class="status-label">Eszköz: ${escapeHtml(ticket.deviceType)} • ${new Date(ticket.createdAt).toLocaleString('hu-HU')}</p>
            <p>${escapeHtml(ticket.issue)}</p>
            <div class="ticket-actions">
                <div class="ticket-quick-actions">
                    ${["Beérkezett","Diagnosztika","Javítás alatt","Kész"].map(status => `
                        <button class="btn btn-ghost ticket-status-btn ${ticket.status === status ? 'active' : ''}" data-status="${status}">${status}</button>
                    `).join('')}
                </div>
                <label>Admin megjegyzés
                    <textarea class="ticket-notes" placeholder="Belső megjegyzés...">${escapeHtml(ticket.adminNote || '')}</textarea>
                </label>
                <button class="btn btn-primary btn-block ticket-save">Mentés</button>
                <button class="btn btn-ghost btn-block offer-toggle">Ajánlat szerkesztés</button>
                <div class="offer-editor">
                    <label>Anyagok
                        <textarea class="ticket-offer-items">${escapeHtml(ticket.offer?.items || '')}</textarea>
                    </label>
                    <label>Munkadíj
                        <input class="ticket-offer-labor" type="text" value="${escapeHtml(ticket.offer?.labor || '')}">
                    </label>
                    <label>Összesen
                        <input class="ticket-offer-total" type="text" value="${escapeHtml(ticket.offer?.total || ticket.offer?.price || '')}">
                    </label>
                    <label>Ajánlat részletek
                        <textarea class="ticket-offer-details">${escapeHtml(ticket.offer?.details || '')}</textarea>
                    </label>
                    <button class="btn btn-primary btn-block ticket-send-offer">Ajánlat küldése</button>
                </div>
            </div>
        `;
        ticketsList.appendChild(card);
    });
}

messagesList?.addEventListener('click', (e) => {
    const card = e.target.closest('.message-card');
    if (!card) return;
    const messageId = card.dataset.id;

    if (e.target.classList.contains('delete')) {
        fetch(`/admin/messages/${messageId}`, { method: 'DELETE' })
            .then(res => res.json())
            .then(data => data.success ? card.remove() : showToast(data.message || 'Hiba', true));
    }
    if (e.target.classList.contains('reply')) {
        const email = card.querySelector('.status-label')?.textContent?.trim() || '';
        replyEmailInput.value = email;
        replyMessageIdInput.value = messageId;
        modal.style.display = 'block';
    }
});

ticketsList?.addEventListener('click', (e) => {
    const card = e.target.closest('.ticket-card');
    if (!card) return;
    const code = card.dataset.code;

    if (e.target.classList.contains('ticket-status-btn')) {
        const status = e.target.dataset.status;
        card.querySelectorAll('.ticket-status-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        card.dataset.status = status;
    }

    if (e.target.classList.contains('ticket-save')) {
        const status = card.dataset.status || "Beérkezett";
        const adminNote = card.querySelector('.ticket-notes').value;
        fetch(`/admin/tickets/${code}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status, adminNote })
        })
        .then(res => res.json())
        .then(result => result.success ? showToast('Mentve!') : showToast(result.message || 'Hiba', true));
    }

    if (e.target.classList.contains('offer-toggle')) {
        card.querySelector('.offer-editor').classList.toggle('open');
    }

    if (e.target.classList.contains('ticket-send-offer')) {
        const items = card.querySelector('.ticket-offer-items').value;
        const labor = card.querySelector('.ticket-offer-labor').value;
        const total = card.querySelector('.ticket-offer-total').value;
        const details = card.querySelector('.ticket-offer-details').value;
        if (!total || !details) {
            showToast('Az ajánlathoz összeg és részletek szükségesek.', true);
            return;
        }
        fetch(`/admin/tickets/${code}/offer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items, labor, total, details })
        })
        .then(res => res.json())
        .then(result => result.success ? showToast('Ajánlat elküldve!') : showToast(result.message || 'Hiba', true));
    }
});

closeModalBtn?.addEventListener('click', () => { if (modal) modal.style.display = 'none'; });
window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

replyForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = { to: replyEmailInput.value, text: replyMessageTextarea.value, messageId: replyMessageIdInput.value };
    fetch('/admin/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => result.success ? showToast('Válasz elküldve!') : showToast(result.message || 'Hiba', true));
});

searchInput?.addEventListener('input', renderTickets);
filterSelect?.addEventListener('change', renderTickets);
sortSelect?.addEventListener('change', renderTickets);

loadMessages();
loadTickets();
