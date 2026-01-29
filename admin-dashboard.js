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

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
});

const escapeHtml = (value) => {
    if (!value) return "";
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
};

function loadMessages() {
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
                card.className = 'message-card';
                if (msg.answered) { card.classList.add('answered'); }
                card.dataset.id = msg.id;
                card.innerHTML = `
                    <div class="message-actions">
                        <button class="action-btn reply" title="Válasz"><i class="fas fa-reply"></i></button>
                        <button class="action-btn delete" title="Törlés"><i class="fas fa-trash-alt"></i></button>
                    </div>
                    <div class="message-header">
                        <h3>${escapeHtml(msg.name)} ${msg.answered ? '<i class="fas fa-check-circle answered-icon"></i>' : ''}</h3>
                        <span>${escapeHtml(msg.email)}</span>
                    </div>
                    <div class="message-body">
                        <p>${escapeHtml(msg.message)}</p>
                        <small>${new Date(msg.timestamp).toLocaleString('hu-HU')}</small>
                    </div>
                `;
                messagesList.appendChild(card);
            });
        });
}

function loadTickets() {
    fetch('/admin/tickets')
        .then(res => {
            if (!res.ok) { window.location.href = '/admin/login.html'; return; }
            return res.json();
        })
        .then(tickets => {
            ticketsList.innerHTML = '';
            if (!tickets || tickets.length === 0) {
                ticketsList.innerHTML = '<p>Nincsenek hibajegyek.</p>';
                return;
            }
            tickets.reverse().forEach(ticket => {
                const card = document.createElement('div');
                card.className = 'ticket-card';
                card.dataset.code = ticket.code;
                card.innerHTML = `
                    <h3>${escapeHtml(ticket.code)} — ${escapeHtml(ticket.name)}</h3>
                    <div class="ticket-meta">${escapeHtml(ticket.email)} • ${escapeHtml(ticket.phone)} • ${escapeHtml(ticket.deviceType)}</div>
                    <p>${escapeHtml(ticket.issue)}</p>
                    <div class="ticket-actions">
                        <label>
                            Státusz
                            <select class="ticket-status">
                                <option ${ticket.status === 'Beérkezett' ? 'selected' : ''}>Beérkezett</option>
                                <option ${ticket.status === 'Diagnosztika' ? 'selected' : ''}>Diagnosztika</option>
                                <option ${ticket.status === 'Javítás alatt' ? 'selected' : ''}>Javítás alatt</option>
                                <option ${ticket.status === 'Kész' ? 'selected' : ''}>Kész</option>
                            </select>
                        </label>
                        <label>
                            Megjegyzés (belső)
                            <textarea class="ticket-notes" placeholder="Ide írj belső megjegyzést...">${escapeHtml(ticket.notes || '')}</textarea>
                        </label>
                        <label>
                            Ajánlat ár
                            <input class="ticket-offer-price" type="text" placeholder="Pl. 29 900 Ft" value="${escapeHtml(ticket.offer?.price || '')}">
                        </label>
                        <label>
                            Ajánlat részletek
                            <textarea class="ticket-offer-details" placeholder="Ajánlat leírása...">${escapeHtml(ticket.offer?.details || '')}</textarea>
                        </label>
                        <button class="btn btn-primary ticket-save">Státusz mentése</button>
                        <button class="btn btn-ghost ticket-send-offer">Ajánlat küldése</button>
                        ${ticket.diagnosticsToken ? `<p class="ticket-meta">Diagnosztikai token: <strong>${escapeHtml(ticket.diagnosticsToken)}</strong></p>` : ''}
                    </div>
                `;
                ticketsList.appendChild(card);
            });
        });
}

messagesList.addEventListener('click', (e) => {
    const target = e.target.closest('.action-btn');
    if (!target) return;
    const card = target.closest('.message-card');
    const messageId = card.dataset.id;

    if (target.classList.contains('delete')) {
        if (confirm('Biztosan törli ezt az üzenetet?')) {
            fetch(`/admin/messages/${messageId}`, { method: 'DELETE' })
                .then(res => res.json())
                .then(data => {
                    if (data.success) { card.remove(); }
                    else { alert('Hiba a törlés során: ' + (data.message || 'Ismeretlen hiba.')); }
                });
        }
    }

    if (target.classList.contains('reply')) {
        const email = card.querySelector('.message-header span').textContent;
        replyEmailInput.value = email;
        replyMessageIdInput.value = messageId;
        modal.style.display = 'block';
    }
});

ticketsList.addEventListener('click', (e) => {
    const card = e.target.closest('.ticket-card');
    if (!card) return;
    const code = card.dataset.code;

    if (e.target.classList.contains('ticket-save')) {
        const status = card.querySelector('.ticket-status').value;
        const notes = card.querySelector('.ticket-notes').value;

        fetch(`/admin/tickets/${code}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status, notes })
        })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                alert('Hibajegy frissítve!');
                loadTickets();
            } else {
                alert('Hiba: ' + result.message);
            }
        });
    }

    if (e.target.classList.contains('ticket-send-offer')) {
        const price = card.querySelector('.ticket-offer-price').value;
        const details = card.querySelector('.ticket-offer-details').value;

        fetch(`/admin/tickets/${code}/offer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ price, details })
        })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                alert('Ajánlat elküldve!');
                loadTickets();
            } else {
                alert('Hiba: ' + result.message);
            }
        });
    }
});

closeModalBtn.onclick = () => modal.style.display = 'none';
window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

replyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = { to: replyEmailInput.value, text: replyMessageTextarea.value, messageId: replyMessageIdInput.value };

    fetch('/admin/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
        if (result.success) {
            alert('Válasz sikeresen elküldve!');
            modal.style.display = 'none';
            replyForm.reset();
            loadMessages();
        } else {
            alert('Hiba a válasz küldése során: ' + result.message);
        }
    });
});

loadMessages();
loadTickets();
