
# ======================================================
# TICKET DESK
# BACKEND : ENVOI AUTOMATIQUE DES RÉCAPITULATIFS
# WALY TRANSFERT / MONY TRANSFERT
# ======================================================

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

from email.message import EmailMessage

from dotenv import load_dotenv

import smtplib
import os


# ======================================================
# 1. CHARGEMENT DES VARIABLES SECRÈTES
# ======================================================

load_dotenv()

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 20 * 1024


# ======================================================
# 2. CONFIGURATION CORS
# ======================================================

origins = os.getenv(
    "ALLOWED_ORIGINS",
    "https://mrwhite19-dev.github.io"
).split(",")

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [origin.strip() for origin in origins]
        }
    }
)


# ======================================================
# 3. LIMITATION DES ENVOIS
# ======================================================

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["20 per hour"]
)


# ======================================================
# 4. CONFIGURATION GMAIL
# ======================================================

# Adresse Gmail utilisée pour envoyer les messages
GMAIL_ADDRESS = os.getenv("GMAIL_ADDRESS")

# Mot de passe d'application Gmail
GMAIL_PASSWORD = os.getenv("yano nmgm ffvc hfld")

# Adresse qui reçoit les récapitulatifs
ADMIN_EMAIL = "yaoyedejeanyvesjocelyn@gmail.com"


# ======================================================
# 5. FONCTION D'ENVOI DES E-MAILS
# ======================================================

def send_email(destination, subject, content):

    message = EmailMessage()

    message["Subject"] = subject
    message["From"] = GMAIL_ADDRESS
    message["To"] = destination

    message.set_content(content)

    # Connexion sécurisée à Gmail
    with smtplib.SMTP_SSL(
        "smtp.gmail.com",
        465,
        timeout=20
    ) as server:

        server.login(
            GMAIL_ADDRESS,
            GMAIL_PASSWORD
        )

        server.send_message(message)


# ======================================================
# 6. ROUTE : RÉCEPTION DU RÉCAPITULATIF
# ======================================================

@app.route("/api/send-summary", methods=["POST"])
@limiter.limit("5 per minute")
def send_summary():

    try:

        # Vérifier que les données reçues sont du JSON
        data = request.get_json(silent=True)

        if not isinstance(data, dict):

            return jsonify({
                "success": False,
                "message": "Données invalides."
            }), 400


        # Récupérer les lignes du récapitulatif
        rows = data.get("rows")

        if (
            not isinstance(rows, list)
            or not rows
            or len(rows) > 10
        ):

            return jsonify({
                "success": False,
                "message": "Récapitulatif invalide."
            }), 400


        # Vérifier chaque ligne
        summary = []

        for row in rows:

            if (
                not isinstance(row, list)
                or len(row) != 2
            ):

                return jsonify({
                    "success": False,
                    "message": "Ligne invalide."
                }), 400


            label = str(row[0]).strip()[:150]
            value = str(row[1]).strip()[:1000]

            if not label or not value:

                return jsonify({
                    "success": False,
                    "message": "Champ vide."
                }), 400


            summary.append(
                f"{label} : {value}"
            )


        # Construire le message administratif
        email_content = (
            "NOUVEAU RÉCAPITULATIF DE DÉMONSTRATION\n"
            "========================================\n\n"
            + "\n".join(summary)
            + "\n\n"
            "----------------------------------------\n"
            "TicketDesk - Mode démonstration\n"
            "Aucune opération financière réelle effectuée."
        )


        # Vérifier les identifiants Gmail
        if not all([
            GMAIL_ADDRESS,
            GMAIL_PASSWORD,
            ADMIN_EMAIL
        ]):

            raise RuntimeError(
                "Configuration Gmail incomplète."
            )


        # Envoyer le message à l'administration
        send_email(
            ADMIN_EMAIL,
            "TicketDesk - Nouveau récapitulatif de démonstration",
            email_content
        )


        # Confirmer la réception côté serveur
        return jsonify({

            "success": True,

            "message": "Récapitulatif transmis à l'administration."

        }), 200


    except Exception:

        app.logger.exception(
            "Erreur pendant l'envoi du récapitulatif"
        )

        return jsonify({

            "success": False,

            "message": "Impossible de transmettre le récapitulatif."

        }), 500


# ======================================================
# 7. ROUTE DE TEST DU BACKEND
# ======================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({

        "application": "TicketDesk",

        "status": "online",

        "mode": "demonstration"

    }), 200


# ======================================================
# 8. DÉMARRAGE LOCAL
# ======================================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )


# ======================================================
# FIN DU BACKEND
# ======================================================



