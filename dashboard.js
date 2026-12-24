
"use strict";

// Clés de stockage déjà utilisées dans les autres pages.
const CLE_MEMBRES = "adesq_membres";
const CLE_ACTIVITES = "adesq_activites";

// Lire les données enregistrées.
function lireDonnees(cle) {
    try {
        const donnees = localStorage.getItem(cle);

        if (!donnees) {
            return [];
        }

        const resultat = JSON.parse(donnees);

        return Array.isArray(resultat) ? resultat : [];
    } catch (erreur) {
        console.error("Erreur de lecture :", cle, erreur);
        return [];
    }
}

// Vérifier qu'un membre possède les informations nécessaires.
function membreValide(membre) {
    return membre &&
        typeof membre.prenom === "string" &&
        typeof membre.nom === "string" &&
        Number.isFinite(Number(membre.age)) &&
        Number(membre.age) >= 0;
}

// Vérifier qu'une activité est exploitable.
function activiteValide(activite) {
    return activite &&
        typeof activite.id === "string" &&
        typeof activite.titre === "string" &&
        typeof activite.date === "string" &&
        typeof activite.lieu === "string" &&
        typeof activite.description === "string" &&
        ["Prévue", "En cours", "Terminée"].includes(activite.statut);
}

// Formater une date au format jour/mois/année.
function formaterDate(dateTexte) {
    const morceaux = dateTexte.split("-");

    if (morceaux.length !== 3) {
        return dateTexte;
    }

    return morceaux[2] + "/" + morceaux[1] + "/" + morceaux[0];
}

// Afficher une valeur dans un élément HTML.
function afficherValeur(id, valeur) {
    document.getElementById(id).textContent = valeur;
}

// Afficher les statistiques des membres.
function afficherStatistiquesMembres() {
    const membres = lireDonnees(CLE_MEMBRES).filter(membreValide);

    const majeurs = membres.filter(function (membre) {
        return Number(membre.age) >= 18;
    });

    const mineurs = membres.filter(function (membre) {
        return Number(membre.age) < 18;
    });

    afficherValeur("dashboard-total-membres", membres.length);
    afficherValeur("dashboard-majeurs", majeurs.length);
    afficherValeur("dashboard-mineurs", mineurs.length);
}

// Afficher les statistiques et les prochaines activités.
function afficherStatistiquesActivites() {
    const activites = lireDonnees(CLE_ACTIVITES).filter(activiteValide);

    const prevues = activites.filter(function (activite) {
        return activite.statut === "Prévue";
    });

    const enCours = activites.filter(function (activite) {
        return activite.statut === "En cours";
    });

    const terminees = activites.filter(function (activite) {
        return activite.statut === "Terminée";
    });

    afficherValeur("dashboard-total-activites", activites.length);
    afficherValeur("dashboard-prevues", prevues.length);
    afficherValeur("dashboard-en-cours", enCours.length);
    afficherValeur("dashboard-terminees", terminees.length);

    afficherProchainesActivites(prevues);
}

// Afficher les activités prévues, classées par date.
function afficherProchainesActivites(activites) {
    const conteneur = document.getElementById(
        "dashboard-prochaines-activites"
    );

    const messageVide = document.getElementById(
        "dashboard-aucune-activite"
    );

    conteneur.replaceChildren();

    // Garder les activités dont la date est aujourd'hui ou après.
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);

    const activitesAVenir = activites
        .filter(function (activite) {
            // Construire la date localement pour éviter les décalages de fuseau.
            const morceaux = activite.date.split("-");

            if (morceaux.length !== 3) {
                return false;
            }

            const dateActivite = new Date(
                Number(morceaux[0]),
                Number(morceaux[1]) - 1,
                Number(morceaux[2])
            );

            return !Number.isNaN(dateActivite.getTime()) &&
                dateActivite >= aujourdHui;
        })
        .sort(function (a, b) {
            return a.date.localeCompare(b.date);
        })
        .slice(0, 5);

    activitesAVenir.forEach(function (activite) {
        const carte = document.createElement("article");
        carte.className = "carte";

        const titre = document.createElement("h3");
        titre.textContent = activite.titre;
        carte.appendChild(titre);

        const date = document.createElement("p");
        date.textContent = "📅 Date : " + formaterDate(activite.date);
        carte.appendChild(date);

        const lieu = document.createElement("p");
        lieu.textContent = "📍 Lieu : " + activite.lieu;
        carte.appendChild(lieu);

        const description = document.createElement("p");
        description.textContent = activite.description;
        carte.appendChild(description);

        conteneur.appendChild(carte);
    });

    messageVide.hidden = activitesAVenir.length !== 0;
}

// Actualiser toutes les données du tableau de bord.
function actualiserTableauDeBord() {
    afficherStatistiquesMembres();
    afficherStatistiquesActivites();
}

// Actualiser au chargement de la page.
actualiserTableauDeBord();

// Actualiser aussi lorsque l'utilisateur revient sur cet onglet.
window.addEventListener("focus", actualiserTableauDeBord);

// Actualiser si les données changent dans un autre onglet
// du même navigateur.
window.addEventListener("storage", function (evenement) {
    if (
        evenement.key === CLE_MEMBRES ||
        evenement.key === CLE_ACTIVITES
    ) {
        actualiserTableauDeBord();
    }
});
