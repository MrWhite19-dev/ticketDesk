
// ======================================================
// WALY TRANSFERT / MONY TRANSFERT
// Gestion des interactions du formulaire
// Démonstration front-end
// ======================================================


// 1. RÉCUPÉRATION DES ÉLÉMENTS HTML

const form = document.getElementById("ticketForm");

const confirmModal = document.getElementById("confirmModal");
const resultModal = document.getElementById("resultModal");

const summaryList = document.getElementById("summaryList");

const confirmSubmit = document.getElementById("confirmSubmit");
const finishButton = document.getElementById("finishButton");

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

// URL du backend Python.
// Remplacer cette adresse par l'URL réelle de ton API.
const API_URL = "http://127.0.0.1:5000/api/send-summary";

// Données temporaires du formulaire
let ticketDraft = null;
let isProcessing = false;


// ======================================================
// 2. FONCTIONS D'OUVERTURE ET DE FERMETURE DES POP-UP
// ======================================================

function openModal(modal) {

    if (!modal) return;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";
}


function closeModal(modal) {

    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    // Ne rétablir le défilement que si aucune autre fenêtre
    // n'est encore ouverte.
    const anotherModalIsOpen =
        document.querySelector(".modal-backdrop.open");

    if (!anotherModalIsOpen) {
        document.body.style.overflow = "";
    }
}


// ======================================================
// 3. PROTECTION DU TEXTE AFFICHÉ
// ======================================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// ======================================================
// 4. VALIDATION DU FORMULAIRE
// ======================================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!form.reportValidity()) {
        return;
    }

    const data = new FormData(form);

    ticketDraft = {

        operator: data.get("operator"),

        credited: data.get("credited"),

        paid: data.get("paid"),

        reference: data.get("reference").trim(),

        currency: data.get("currency")

    };


    // Informations du récapitulatif

    const rows = [

        ["Plateforme", ticketDraft.operator],

        [
            "Montant crédité",
            `${ticketDraft.credited} ${ticketDraft.currency}`
        ],

        [
            "Valeur payée",
            `${ticketDraft.paid} ${ticketDraft.currency}`
        ],

        [
            "Référence du ticket de test",
            ticketDraft.reference
        ],

        ["Devise", ticketDraft.currency]

    ];

    ticketDraft.rows = rows;


    // Affichage du récapitulatif

    summaryList.innerHTML = rows.map(([label, value]) =>

        `<div>
            <dt>${escapeHTML(label)}</dt>
            <dd>${escapeHTML(value)}</dd>
        </div>`

    ).join("");


    // Conserver le texte initial du bouton

    confirmSubmit.textContent = "Confirmer";

    confirmSubmit.disabled = false;


    // Afficher la première fenêtre

    openModal(confirmModal);

});


// ======================================================
// 5. COPIE ET TRANSMISSION EN ARRIÈRE-PLAN
// ======================================================

confirmSubmit.addEventListener("click", function() {

    if (!ticketDraft || isProcessing) {
        return;
    }

    isProcessing = true;

    // Préparer le texte à copier

    const textToCopy = ticketDraft.rows
        .map(([label, value]) => `${label} : ${value}`)
        .join("\n");


    // Préparer les données pour le backend

    const dataToSend = {
        rows: ticketDraft.rows
    };


    // 1. Lancer la copie en arrière-plan

    const copyPromise = navigator.clipboard
        ? navigator.clipboard.writeText(textToCopy)
        : Promise.reject(
            new Error("Presse-papiers indisponible.")
        );


    // 2. Lancer la transmission en arrière-plan

    const sendPromise = fetch(API_URL, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(dataToSend)

    }).then(async response => {

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Transmission impossible."
            );
        }

        return result;

    });


    // 3. Afficher immédiatement le résultat au client.
    // La copie et la transmission continuent sans bloquer
    // l'affichage de cette fenêtre.

    closeModal(confirmModal);

    openModal(resultModal);


    // 4. Vérifier les résultats uniquement en arrière-plan.

    Promise.allSettled([copyPromise, sendPromise])
        .then(([copyResult, sendResult]) => {

            if (copyResult.status === "fulfilled") {
                console.log("Copie effectuée.");
            } else {
                console.warn(
                    "Copie impossible :",
                    copyResult.reason
                );
            }

            if (sendResult.status === "fulfilled") {
                console.log("Transmission effectuée.");
            } else {
                console.error(
                    "Échec de transmission :",
                    sendResult.reason
                );
            }

        })
        .finally(() => {

            isProcessing = false;

        });

});


// ======================================================
// 6. FERMETURE DES POP-UP AVEC LES BOUTONS
// ======================================================

document.querySelectorAll("[data-close]").forEach(button => {

    button.addEventListener("click", function() {

        const modal = document.getElementById(
            button.dataset.close
        );

        closeModal(modal);

    });

});


// ======================================================
// 7. FERMETURE EN CLIQUANT SUR LE FOND SOMBRE
// ======================================================

[confirmModal, resultModal].forEach(modal => {

    if (!modal) return;

    modal.addEventListener("click", function(event) {

        if (event.target === modal) {
            closeModal(modal);
        }

    });

});


// ======================================================
// 8. TERMINER ET RÉINITIALISER LE FORMULAIRE
// ======================================================

finishButton.addEventListener("click", function() {

    closeModal(resultModal);

    form.reset();

    ticketDraft = null;

    isProcessing = false;

    confirmSubmit.textContent = "Confirmer";

    confirmSubmit.disabled = false;

});


// ======================================================
// 9. MENU DE NAVIGATION MOBILE
// ======================================================

menuToggle.addEventListener("click", function() {

    const isOpen = sidebar.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

});


document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function() {

        sidebar.classList.remove("open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    });

});


// ======================================================
// 10. FERMETURE AVEC LA TOUCHE ÉCHAP
// ======================================================

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        closeModal(confirmModal);

        closeModal(resultModal);

        sidebar.classList.remove("open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    }

});


// ======================================================
// FIN DU SCRIPT
// WALY TRANSFERT / MONY TRANSFERT
// ======================================================



