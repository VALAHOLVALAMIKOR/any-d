const uploadButton = document.getElementById("diagnostics-upload");
const uploadInput = document.getElementById("diagnostics-file");
const uploadStatus = document.getElementById("diagnostics-status");

const setUploadStatus = (message, isError = false) => {
    if (!uploadStatus) return;
    uploadStatus.textContent = message;
    uploadStatus.classList.toggle("error", isError);
    uploadStatus.classList.toggle("success", !isError);
};

uploadButton?.addEventListener("click", async () => {
    if (!uploadInput || !uploadInput.files || uploadInput.files.length === 0) {
        setUploadStatus("Válassz egy fájlt a feltöltéshez.", true);
        return;
    }

    const token = window.currentDiagnosticsToken;
    if (!token) {
        setUploadStatus("Nincs diagnosztikai token ehhez a hibajegyhez.", true);
        return;
    }

    const file = uploadInput.files[0];
    setUploadStatus("Feltöltés folyamatban...");

    try {
        const response = await fetch(`/diagnostics/upload?token=${encodeURIComponent(token)}`, {
            method: "POST",
            headers: { "Content-Type": file.type || "application/octet-stream" },
            body: file
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.message || "Hiba a feltöltés közben.");
        }
        setUploadStatus("Diagnosztika sikeresen feltöltve.", false);
    } catch (error) {
        setUploadStatus(error.message || "Hiba történt.", true);
    }
});
