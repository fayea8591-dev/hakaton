
const listeMembres = document.getElementById("liste-membres");
const champRecherche = document.getElementById("recherche");

const totalMembres = document.getElementById("total-membres");
const membresMajeurs = document.getElementById("membres-majeurs");
const membresMineurs = document.getElementById("membres-mineurs");

const message = document.getElementById("message");
const aucunMembre = document.getElementById("aucun-membre");

// Récupérer les membres enregistrés
function chargerMembres() {
    try {
        const donnees = JSON.parse(
            localStorage.getItem("adesq_membres") || "[]"
        );

        if (!Array.isArray(donnees)) {
            return [];
        }

        return donnees.filter(membre =>
            membre &&
            typeof membre.id === "string" &&
            typeof membre.prenom === "string" &&
            typeof membre.nom === "string" &&
            typeof membre.age === "number" &&
            typeof membre.telephone === "string"
        );
    } catch (erreur) {
        message.textContent = "Impossible de lire les données enregistrées.";
        return [];
    }
}

// Afficher les statistiques
function afficherStatistiques(membres) {
    totalMembres.textContent = membres.length;

    membresMajeurs.textContent = membres.filter(
        membre => membre.age >= 18
    ).length;

    membresMineurs.textContent = membres.filter(
        membre => membre.age < 18
    ).length;
}

// Afficher les membres dans le tableau
function afficherMembres() {
    const membres = chargerMembres();

    const recherche = champRecherche.value
        .trim()
        .toLocaleLowerCase("fr");

    const resultats = membres.filter(membre => {
        const nomComplet =
            (membre.prenom + " " + membre.nom).toLocaleLowerCase("fr");

        return nomComplet.includes(recherche);
    });

    listeMembres.replaceChildren();

    resultats.forEach(membre => {
        const ligne = document.createElement("tr");

        [membre.prenom, membre.nom, membre.age, membre.telephone]
            .forEach(valeur => {
                const cellule = document.createElement("td");
                cellule.textContent = valeur;
                ligne.appendChild(cellule);
            });

        const celluleAction = document.createElement("td");
        const boutonSupprimer = document.createElement("button");

        boutonSupprimer.type = "button";
        boutonSupprimer.textContent = "Supprimer";
        boutonSupprimer.className = "bouton-supprimer";

        boutonSupprimer.addEventListener("click", function () {
            supprimerMembre(membre.id);
        });

        celluleAction.appendChild(boutonSupprimer);
        ligne.appendChild(celluleAction);

        listeMembres.appendChild(ligne);
    });

    afficherStatistiques(membres);

    aucunMembre.hidden = resultats.length !== 0;

    if (membres.length === 0) {
        aucunMembre.textContent =
            "Aucun membre enregistré. Commencez par inscrire un membre.";
    } else {
        aucunMembre.textContent =
            "Aucun membre ne correspond à votre recherche.";
    }
}

// Supprimer un membre après confirmation
function supprimerMembre(id) {
    const confirmation = window.confirm(
        "Voulez-vous vraiment supprimer ce membre ?"
    );

    if (!confirmation) {
        return;
    }

    const membres = chargerMembres();

    const nouveauxMembres = membres.filter(
        membre => membre.id !== id
    );

    if (nouveauxMembres.length === membres.length) {
        return;
    }

    try {
        localStorage.setItem(
            "adesq_membres",
            JSON.stringify(nouveauxMembres)
        );

        message.textContent = "Le membre a été supprimé.";
        message.style.color = "#176b43";

        afficherMembres();
    } catch (erreur) {
        message.textContent =
            "La suppression n'a pas pu être enregistrée.";
        message.style.color = "#b83232";
    }
}

// Actualiser la recherche pendant la saisie
champRecherche.addEventListener("input", afficherMembres);

// Affichage au chargement de la page
afficherMembres();
