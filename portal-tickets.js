const ticketForm = document.getElementById("ticket-form");
const ticketStatus = document.getElementById("ticket-status");
const ticketResult = document.getElementById("ticket-result");
const ticketCode = document.getElementById("ticket-code");
const ticketLink = document.getElementById("ticket-link");

const setStatus = (message, isError = false) => {
    if (!ticketStatus) return;
    ticketStatus.textContent = message;
    ticketStatus.classList.toggle("error", isError);
    ticketStatus.classList.toggle("success", !isError);
};

ticketForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("Küldés folyamatban...");

    const submitButton = ticketForm.querySelector(".portal-submit");
    if (submitButton) submitButton.disabled = true;

    const formData = new FormData(ticketForm);
    const payload = Object.fromEntries(formData.entries());

    try {
        const response = await fetch("/tickets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Hiba történt a hibajegy küldése közben.");
        }

        setStatus("Hibajegy sikeresen elküldve!", false);
        if (ticketCode) ticketCode.textContent = data.code;
        if (ticketLink) ticketLink.href = `status.html?code=${encodeURIComponent(data.code)}`;
        if (ticketResult) ticketResult.classList.remove("hidden");
        ticketForm.reset();
    } catch (error) {
        setStatus(error.message || "Hiba történt.", true);
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});
