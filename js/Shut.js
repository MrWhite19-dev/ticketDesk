
const siteUrl = document.getElementById("siteUrl");
const statusText = document.getElementById("status");
const lastCheck = document.getElementById("lastCheck");
const logs = document.getElementById("logs");

let surveillance = null;

function addLog(message) {
    const entry = document.createElement("p");
    entry.textContent = new Date().toLocaleString("fr-FR")
        + " — " + message;

    if (logs.textContent.includes("Aucun événement")) {
        logs.innerHTML = "";
    }

    logs.prepend(entry);
}

async function checkSite() {
    const url = siteUrl.value.trim();

    try {
        new URL(url);

        lastCheck.textContent = "Vérification en cours...";

        await fetch(url, {
            mode: "no-cors",
            cache: "no-store"
        });

        statusText.textContent = "Requête envoyée";
        lastCheck.textContent = new Date().toLocaleString("fr-FR");

        addLog("Requête envoyée au site : " + url);

    } catch (error) {
        statusText.textContent = "Erreur de vérification";
        addLog("Impossible d'effectuer la requête.");
    }
}

document.getElementById("startBtn").addEventListener("click", () => {
    if (!siteUrl.value.trim()) {
        alert("Entre l'adresse de ton site.");
        return;
    }

    if (surveillance) return;

    checkSite();
    surveillance = setInterval(checkSite, 60000);

    addLog("Surveillance locale démarrée.");
});

document.getElementById("stopBtn").addEventListener("click", () => {
    clearInterval(surveillance);
    surveillance = null;

    statusText.textContent = "Surveillance arrêtée";
    addLog("Surveillance arrêtée.");
});
