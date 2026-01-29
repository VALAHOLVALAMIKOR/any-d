const statusInput = document.getElementById("status-code");
const statusButton = document.getElementById("status-btn");
const statusMessage = document.getElementById("status-message");
const statusResult = document.getElementById("status-result");
const offerBox = document.getElementById("offer-box");
const offerActions = document.getElementById("offer-actions");
const offerAccept = document.getElementById("offer-accept");
const offerDecline = document.getElementById("offer-decline");
const diagnosticsStatus = document.getElementById("diagnostics-status");

const STATUS_STEPS = ["Beérkezett", "Diagnosztika", "Javítás alatt", "Kész"];

const setStatusMessage = (message, isError = false) => {
    if (!statusMessage) return;
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
    statusMessage.classList.toggle("success", !isError);
};

const escapeHtml = (value) => {
    if (!value) return "";
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
};

const renderTicket = (ticket) => {
    if (!statusResult) return;
    statusResult.innerHTML = "";

    const timeline = document.createElement("div");
    timeline.className = "status-timeline";
    const currentIndex = STATUS_STEPS.indexOf(ticket.status);

    STATUS_STEPS.forEach((step, index) => {
        const stepEl = document.createElement("div");
        stepEl.className = "timeline-step";
        if (index <= currentIndex) stepEl.classList.add("done");
        if (index === currentIndex) stepEl.classList.add("current");
        stepEl.innerHTML = `
            <span class="timeline-dot"></span>
            <span class="timeline-label">${escapeHtml(step)}</span>
        `;
        timeline.appendChild(stepEl);
    });

    const cards = document.createElement("div");
    cards.className = "status-cards";
    cards.innerHTML = `
        <div class="status-card">
            <span class="status-label">Hibajegykód</span>
            <strong>${escapeHtml(ticket.code)}</strong>
        </div>
        <div class="status-card">
            <span class="status-label">Állapot</span>
            <strong>${escapeHtml(ticket.status)}</strong>
        </div>
        <div class="status-card">
            <span class="status-label">Létrehozva</span>
            <strong>${new Date(ticket.createdAt).toLocaleString("hu-HU")}</strong>
        </div>
        <div class="status-card">
            <span class="status-label">Frissítve</span>
            <strong>${new Date(ticket.updatedAt).toLocaleString("hu-HU")}</strong>
        </div>
        <div class="status-card status-wide">
            <span class="status-label">Megjegyzés</span>
            <strong>${ticket.notes ? escapeHtml(ticket.notes) : "Nincs megjegyzés."}</strong>
        </div>
    `;

    statusResult.appendChild(timeline);
    statusResult.appendChild(cards);

    if (offerBox && offerActions) {
        if (ticket.offer && ticket.offer.price) {
            offerBox.innerHTML = `
                <div class="offer-card">
                    <p class="offer-price">${escapeHtml(ticket.offer.price)}</p>
                    <p class="offer-details">${escapeHtml(ticket.offer.details || "")}</p>
                    <p class="offer-meta">Küldve: ${new Date(ticket.offer.sentAt).toLocaleString("hu-HU")}</p>
                    <p class="offer-meta">Döntés: ${escapeHtml(ticket.offerStatus)}</p>
                </div>
            `;
            if (ticket.offerStatus === "pending") {
                offerActions.classList.remove("hidden");
            } else {
                offerActions.classList.add("hidden");
            }
        } else {
            offerBox.innerHTML = `<p class="result-empty">Nincs ajánlat a hibajegyre.</p>`;
            offerActions.classList.add("hidden");
        }
    }

    window.currentDiagnosticsToken = ticket.diagnosticsToken || null;
    if (diagnosticsStatus) {
        diagnosticsStatus.textContent = ticket.diagnosticsToken
            ? "Diagnosztikai token elérhető."
            : "Nincs diagnosztikai token ehhez a hibajegyhez.";
    }
};

const fetchTicket = async (code) => {
    if (!code) {
        setStatusMessage("Add meg a hibajegykódot.", true);
        return;
    }

    const normalized = code.trim().toUpperCase();
    setStatusMessage("Lekérés folyamatban...");

    try {
        const response = await fetch(`/ticket/${encodeURIComponent(normalized)}`);
        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.message || "Hibajegy nem található.");
        }
        setStatusMessage("Hibajegy betöltve.", false);
        renderTicket(data.ticket);
    } catch (error) {
        setStatusMessage(error.message || "Hiba történt.", true);
        if (statusResult) {
            statusResult.innerHTML = `<p class="result-empty">${error.message || "Nem található hibajegy."}</p>`;
        }
    }
};

const sendDecision = async (decision) => {
    const code = statusInput?.value?.trim().toUpperCase();
    if (!code) return;
    try {
        const response = await fetch(`/ticket/${encodeURIComponent(code)}/offer/decision`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ decision })
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.message || "Hiba a döntés mentése közben.");
        }
        renderTicket(data.ticket);
    } catch (error) {
        setStatusMessage(error.message || "Hiba történt.", true);
    }
};

offerAccept?.addEventListener("click", () => sendDecision("accepted"));
offerDecline?.addEventListener("click", () => sendDecision("declined"));

statusButton?.addEventListener("click", () => {
    fetchTicket(statusInput?.value);
});

statusInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        fetchTicket(statusInput.value);
    }
});

const params = new URLSearchParams(window.location.search);
const initialCode = params.get("code");
if (initialCode && statusInput) {
    statusInput.value = initialCode;
    fetchTicket(initialCode);
}
