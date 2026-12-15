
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
const API_URL = "https://ticketsdesk.pythonanywhere.com/api/send-summary";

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
            "Valeur ticket",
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

    transmissionFailed = false;
confirmSubmit.textContent = "Confirmer";

    confirmSubmit.disabled = false;


    // Afficher la première fenêtre

    openModal(confirmModal);

});



// ======================================================
// 5. COPIE ET TRANSMISSION AVEC BOUTON DE RÉESSAI
// ======================================================

let transmissionFailed = false;

confirmSubmit.addEventListener("click", async function() {

    if (!ticketDraft || isProcessing) {
        return;
    }

    isProcessing = true;

    confirmSubmit.disabled = true;
    confirmSubmit.textContent = "Transmission en cours...";

    const textToCopy = ticketDraft.rows
        .map(([label, value]) => `${label} : ${value}`)
        .join("\n");

    const dataToSend = {
        rows: ticketDraft.rows
    };

    try {

        // 1. Envoyer les données au backend Python

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(dataToSend)

        });

        const result = await response.json();

        // 2. Vérifier la réponse réelle du backend

        if (!response.ok || !result.success) {

            throw new Error(
                result.message || "Transmission échouée."
            );

        }

        // 3. Transmission réussie

        transmissionFailed = false;

        // Copier le récapitulatif

        try {

            await navigator.clipboard.writeText(textToCopy);

            console.log("Copie effectuée.");

        } catch (copyError) {

            console.warn("Copie impossible :", copyError);

        }

        // 4. Afficher la confirmation uniquement
        // après la réussite du backend

        closeModal(confirmModal);

        openModal(resultModal);

        console.log("Transmission réussie :", result.message);

    } catch (error) {

        // 5. En cas d'échec :
        // ne pas afficher la fenêtre de réussite

        transmissionFailed = true;

        console.error("Échec de transmission :", error);

        confirmSubmit.textContent = "Réessayer";

        // Garder le récapitulatif visible
        // pour permettre une nouvelle tentative

    } finally {

        isProcessing = false;

        confirmSubmit.disabled = false;

        // Conserver le bouton Réessayer
        // après un échec

        if (transmissionFailed) {

            confirmSubmit.textContent = "Réessayer";

        }

    }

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



