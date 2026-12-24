
"use strict";

// Clé utilisée pour enregistrer les activités dans le navigateur.
const CLE_ACTIVITES = "adesq_activites";

// Récupérer les éléments HTML.
const formulaire = document.getElementById("formulaire-activite");
const champTitre = document.getElementById("titre");
const champDate = document.getElementById("date");
const champLieu = document.getElementById("lieu");
const champStatut = document.getElementById("statut");
const champDescription = document.getElementById("description");

const recherche = document.getElementById("recherche-activite");
const listeActivites = document.getElementById("liste-activites");
const aucuneActivite = document.getElementById("aucune-activite");

const messageFormulaire = document.getElementById("message-formulaire");
const messageListe = document.getElementById("message-liste");

// Lire les activités enregistrées.
function lireActivites() {
    try {
        const donnees = localStorage.getItem(CLE_ACTIVITES);

        if (!donnees) {
            return [];
        }

        const activites = JSON.parse(donnees);

        if (!Array.isArray(activites)) {
            return [];
        }

        return activites.filter(function (activite) {
            return activite &&
                typeof activite.id === "string" &&
                typeof activite.titre === "string" &&
                typeof activite.date === "string" &&
                typeof activite.lieu === "string" &&
                typeof activite.description === "string" &&
                ["Prévue", "En cours", "Terminée"].includes(activite.statut);
        });
    } catch (erreur) {
        console.error("Erreur de lecture des activités :", erreur);
        messageListe.textContent =
            "Impossible de lire les activités enregistrées.";
        return [];
    }
}

// Enregistrer les activités.
function enregistrerActivites(activites) {
    try {
        localStorage.setItem(CLE_ACTIVITES, JSON.stringify(activites));
        return true;
    } catch (erreur) {
        console.error("Erreur d'enregistrement :", erreur);
        messageFormulaire.textContent =
            "Erreur : les activités n'ont pas pu être enregistrées.";
        return false;
    }
}

// Formater une date pour l'affichage.
function formaterDate(dateTexte) {
    const morceaux = dateTexte.split("-");

    if (morceaux.length !== 3) {
        return dateTexte;
    }

    return morceaux[2] + "/" + morceaux[1] + "/" + morceaux[0];
}

// Créer un élément de texte.
function creerTexte(parent, balise, texte, classe) {
    const element = document.createElement(balise);
    element.textContent = texte;

    if (classe) {
        element.className = classe;
    }

    parent.appendChild(element);
    return element;
}

// Afficher les statistiques.
function afficherStatistiques(activites) {
    document.getElementById("total-activites").textContent =
        activites.length;

    document.getElementById("activites-prevues").textContent =
        activites.filter(function (activite) {
            return activite.statut === "Prévue";
        }).length;

    document.getElementById("activites-terminees").textContent =
        activites.filter(function (activite) {
            return activite.statut === "Terminée";
        }).length;
}

// Afficher une activité sous forme de carte.
function creerCarteActivite(activite) {
    const carte = document.createElement("article");
    carte.className = "carte";

    creerTexte(carte, "h3", activite.titre);

    creerTexte(
        carte,
        "p",
        "📅 Date : " + formaterDate(activite.date)
    );

    creerTexte(
        carte,
        "p",
        "📍 Lieu : " + activite.lieu
    );

    creerTexte(
        carte,
        "p",
        "Description : " + activite.description
    );

    // Choisir une couleur de statut.
    const statut = document.createElement("p");
    statut.className = "statut-activite";
    statut.textContent = "Statut : " + activite.statut;
    carte.appendChild(statut);

    // Sélecteur pour modifier le statut.
    const labelStatut = document.createElement("label");
    labelStatut.textContent = "Modifier le statut :";

    const selectStatut = document.createElement("select");
    selectStatut.setAttribute(
        "aria-label",
        "Modifier le statut de " + activite.titre
    );

    ["Prévue", "En cours", "Terminée"].forEach(function (valeur) {
        const option = document.createElement("option");
        option.value = valeur;
        option.textContent = valeur;

        if (valeur === activite.statut) {
            option.selected = true;
        }

        selectStatut.appendChild(option);
    });

    labelStatut.appendChild(selectStatut);
    carte.appendChild(labelStatut);

    selectStatut.addEventListener("change", function () {
        const activites = lireActivites();
        const index = activites.findIndex(function (element) {
            return element.id === activite.id;
        });

        if (index === -1) {
            return;
        }

        activites[index].statut = selectStatut.value;

        if (enregistrerActivites(activites)) {
            afficherActivites();
        }
    });

    // Bouton de suppression.
    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.type = "button";
    boutonSupprimer.className = "bouton bouton-secondaire";
    boutonSupprimer.textContent = "Supprimer";

    boutonSupprimer.addEventListener("click", function () {
        const confirmation = window.confirm(
            "Voulez-vous vraiment supprimer cette activité ?"
        );

        if (!confirmation) {
            return;
        }

        const activites = lireActivites().filter(function (element) {
            return element.id !== activite.id;
        });

        if (enregistrerActivites(activites)) {
            afficherActivites();
            messageListe.textContent = "Activité supprimée.";
        }
    });

    carte.appendChild(boutonSupprimer);

    return carte;
}

// Afficher toutes les activités ou celles correspondant à la recherche.
function afficherActivites() {
    const activites = lireActivites();

    afficherStatistiques(activites);
    listeActivites.replaceChildren();

    const terme = recherche.value.trim().toLocaleLowerCase("fr");

    const activitesFiltrees = activites.filter(function (activite) {
        const texte = (
            activite.titre + " " +
            activite.lieu + " " +
            activite.statut + " " +
            activite.description
        ).toLocaleLowerCase("fr");

        return texte.includes(terme);
    });

    activitesFiltrees.forEach(function (activite) {
        listeActivites.appendChild(creerCarteActivite(activite));
    });

    aucuneActivite.hidden = activitesFiltrees.length !== 0;
}

// Ajouter une activité.
formulaire.addEventListener("submit", function (evenement) {
    evenement.preventDefault();

    messageFormulaire.textContent = "";

    const titre = champTitre.value.trim();
    const date = champDate.value;
    const lieu = champLieu.value.trim();
    const statut = champStatut.value;
    const description = champDescription.value.trim();

    if (!titre || !date || !lieu || !description) {
        messageFormulaire.textContent =
            "Veuillez remplir tous les champs obligatoires.";
        return;
    }

    const activites = lireActivites();

    const nouvelleActivite = {
        id: Date.now().toString() +
            Math.random().toString(36).slice(2),
        titre: titre,
        date: date,
        lieu: lieu,
        statut: statut,
        description: description
    };

    activites.push(nouvelleActivite);

    if (enregistrerActivites(activites)) {
        formulaire.reset();
        messageFormulaire.textContent =
            "L'activité a été ajoutée avec succès.";

        afficherActivites();
    }
});

// Actualiser la liste pendant la recherche.
recherche.addEventListener("input", afficherActivites);

// Afficher les activités au chargement de la page.
afficherActivites();
