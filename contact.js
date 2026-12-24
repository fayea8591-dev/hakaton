
"use strict";

// Récupérer les éléments du formulaire.
const formulaireContact = document.getElementById("formulaire-contact");
const champNom = document.getElementById("nom");
const champEmail = document.getElementById("email");
const champSujet = document.getElementById("sujet");
const champMessage = document.getElementById("message");
const retourContact = document.getElementById("retour-contact");

// Clé de stockage des messages de démonstration.
const CLE_MESSAGES = "adesq_messages_contact";

// Traiter l'envoi du formulaire.
formulaireContact.addEventListener("submit", function (evenement) {
    // Empêcher le rechargement automatique de la page.
    evenement.preventDefault();

    retourContact.textContent = "";

    // Récupérer les valeurs et supprimer les espaces inutiles.
    const nom = champNom.value.trim();
    const email = champEmail.value.trim();
    const sujet = champSujet.value;
    const message = champMessage.value.trim();

    // Vérifier que les champs sont remplis.
    if (!nom || !email || !sujet || !message) {
        retourContact.textContent =
            "Veuillez remplir tous les champs obligatoires.";
        return;
    }

    // Vérifier la validité de l'adresse e-mail.
    if (!champEmail.checkValidity()) {
        retourContact.textContent =
            "Veuillez saisir une adresse e-mail valide.";
        return;
    }

    // Préparer le message.
    const nouveauMessage = {
        id: Date.now().toString() +
            Math.random().toString(36).slice(2),
        nom: nom,
        email: email,
        sujet: sujet,
        message: message,
        date: new Date().toISOString()
    };

    try {
        // Charger les messages déjà enregistrés.
        const donnees = localStorage.getItem(CLE_MESSAGES);
        let messages = [];

        if (donnees !== null) {
            messages = JSON.parse(donnees);

            // Vérifier que les données sont bien une liste.
            if (!Array.isArray(messages)) {
                throw new Error("Format de données invalide.");
            }
        }

        // Ajouter le nouveau message.
        messages.push(nouveauMessage);

        // Enregistrer les messages dans le navigateur.
        localStorage.setItem(
            CLE_MESSAGES,
            JSON.stringify(messages)
        );

        // Afficher la confirmation.
        retourContact.textContent =
            "Votre message de démonstration a été enregistré avec succès.";

        // Vider le formulaire.
        formulaireContact.reset();

    } catch (erreur) {
        console.error("Erreur d'enregistrement du message :", erreur);

        retourContact.textContent =
            "Impossible d'enregistrer le message. Réessayez plus tard.";
    }
});
