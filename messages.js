
"use strict";

// Cette clé doit être identique à celle de contact.js.
const CLE_MESSAGES = "adesq_messages_contact";

// Récupérer les éléments de la page.
const listeMessages = document.getElementById("liste-messages");
const rechercheMessage = document.getElementById("recherche-message");
const aucunMessage = document.getElementById("aucun-message");
const messageInformation = document.getElementById("message-information");

// Lire les messages enregistrés.
function lireMessages() {
    try {
        const donnees = localStorage.getItem(CLE_MESSAGES);

        if (!donnees) {
            return [];
        }

        const messages = JSON.parse(donnees);

        if (!Array.isArray(messages)) {
            return [];
        }

        return messages.filter(function (message) {
            return message &&
                typeof message.id === "string" &&
                typeof message.nom === "string" &&
                typeof message.email === "string" &&
                typeof message.sujet === "string" &&
                typeof message.message === "string" &&
                typeof message.date === "string";
        });

    } catch (erreur) {
        console.error("Erreur de lecture des messages :", erreur);
        messageInformation.textContent =
            "Impossible de lire les messages enregistrés.";
        return [];
    }
}

// Enregistrer les messages.
function enregistrerMessages(messages) {
    try {
        localStorage.setItem(CLE_MESSAGES, JSON.stringify(messages));
        return true;
    } catch (erreur) {
        console.error("Erreur d'enregistrement :", erreur);
        messageInformation.textContent =
            "Impossible d'enregistrer cette modification.";
        return false;
    }
}

// Formater la date et l'heure.
function formaterDate(dateTexte) {
    const date = new Date(dateTexte);

    if (Number.isNaN(date.getTime())) {
        return "Date inconnue";
    }

    return date.toLocaleString("fr-FR");
}

// Créer un élément HTML contenant du texte.
function ajouterTexte(parent, balise, texte) {
    const element = document.createElement(balise);
    element.textContent = texte;
    parent.appendChild(element);
    return element;
}

// Mettre à jour les statistiques.
function afficherStatistiques(messages) {
    const aujourdHui = new Date();

    const nombreAujourdHui = messages.filter(function (message) {
        const date = new Date(message.date);

        return !Number.isNaN(date.getTime()) &&
            date.getFullYear() === aujourdHui.getFullYear() &&
            date.getMonth() === aujourdHui.getMonth() &&
            date.getDate() === aujourdHui.getDate();
    }).length;

    document.getElementById("total-messages").textContent =
        messages.length;

    document.getElementById("messages-aujourd-hui").textContent =
        nombreAujourdHui;
}

// Créer la carte d'un message.
function creerCarteMessage(message) {
    const carte = document.createElement("article");
    carte.className = "carte";

    ajouterTexte(carte, "h3", message.sujet);
    ajouterTexte(carte, "p", "Nom : " + message.nom);
    ajouterTexte(carte, "p", "E-mail : " + message.email);
    ajouterTexte(carte, "p", "Date : " + formaterDate(message.date));

    const titreMessage = document.createElement("h4");
    titreMessage.textContent = "Contenu du message";
    carte.appendChild(titreMessage);

    // textContent empêche le contenu du message d'être interprété comme HTML.
    ajouterTexte(carte, "p", message.message);

    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.type = "button";
    boutonSupprimer.className = "bouton bouton-secondaire";
    boutonSupprimer.textContent = "Supprimer ce message";

    boutonSupprimer.addEventListener("click", function () {
        const confirmation = window.confirm(
            "Voulez-vous vraiment supprimer ce message ?"
        );

        if (!confirmation) {
            return;
        }

        const messages = lireMessages().filter(function (element) {
            return element.id !== message.id;
        });

        if (enregistrerMessages(messages)) {
            messageInformation.textContent = "Message supprimé.";
            afficherMessages();
        }
    });

    carte.appendChild(boutonSupprimer);

    return carte;
}

// Afficher les messages et appliquer la recherche.
function afficherMessages() {
    const messages = lireMessages();

    afficherStatistiques(messages);
    listeMessages.replaceChildren();

    const terme = rechercheMessage.value.trim().toLocaleLowerCase("fr");

    const messagesFiltres = messages
        .filter(function (message) {
            const texte = (
                message.nom + " " +
                message.email + " " +
                message.sujet + " " +
                message.message
            ).toLocaleLowerCase("fr");

            return texte.includes(terme);
        })
        .sort(function (a, b) {
            return new Date(b.date).getTime() -
                new Date(a.date).getTime();
        });

    messagesFiltres.forEach(function (message) {
        listeMessages.appendChild(creerCarteMessage(message));
    });

    aucunMessage.hidden = messagesFiltres.length !== 0;
}

// Actualiser la liste lors de la recherche.
rechercheMessage.addEventListener("input", afficherMessages);

// Actualiser quand on revient sur cette page.
window.addEventListener("focus", afficherMessages);

// Affichage initial.
afficherMessages();
