
const formulaire = document.getElementById("formulaire-inscription");
const listeMembres = document.getElementById("liste-membres");
const nombreMembres = document.getElementById("nombre-membres");
const message = document.getElementById("message");

// Charger les membres enregistrés dans le navigateur
let membres = [];

try {
    const donnees = JSON.parse(
        localStorage.getItem("adesq_membres") || "[]"
    );

    if (Array.isArray(donnees)) {
        membres = donnees.filter(membre =>
            membre &&
            typeof membre.id === "string" &&
            typeof membre.prenom === "string" &&
            typeof membre.nom === "string" &&
            typeof membre.age === "number" &&
            typeof membre.telephone === "string"
        );
    }
} catch (erreur) {
    membres = [];
}

// Enregistrer les données
function sauvegarderMembres() {
    try {
        localStorage.setItem("adesq_membres", JSON.stringify(membres));
        return true;
    } catch (erreur) {
        message.textContent =
            "Impossible d'enregistrer les données dans ce navigateur.";
        message.style.color = "#b83232";
        return false;
    }
}

// Afficher la liste des membres
function afficherMembres() {
    listeMembres.replaceChildren();

    membres.forEach(function (membre) {
        const ligne = document.createElement("tr");

        const valeurs = [
            membre.prenom,
            membre.nom,
            membre.age,
            membre.telephone
        ];

        valeurs.forEach(function (valeur) {
            const cellule = document.createElement("td");
            cellule.textContent = valeur;
            ligne.appendChild(cellule);
        });

        const celluleAction = document.createElement("td");
        const bouton = document.createElement("button");

        bouton.type = "button";
        bouton.textContent = "Supprimer";
        bouton.className = "bouton-supprimer";

        bouton.addEventListener("click", function () {
            supprimerMembre(membre.id);
        });

        celluleAction.appendChild(bouton);
        ligne.appendChild(celluleAction);
        listeMembres.appendChild(ligne);
    });

    nombreMembres.textContent = membres.length;
}

// Inscrire un nouveau membre
formulaire.addEventListener("submit", function (event) {
    event.preventDefault();

    const prenom = document.getElementById("prenom").value.trim();
    const nom = document.getElementById("nom").value.trim();
    const age = Number(document.getElementById("age").value);
    const telephone = document.getElementById("telephone").value.trim();
    const cni = document.getElementById("cni").value.trim();

    if (!prenom || !nom || !telephone) {
        afficherMessage("Veuillez remplir les champs obligatoires.", false);
        return;
    }

    if (!Number.isInteger(age) || age < 15 || age > 120) {
        afficherMessage("L'âge doit être compris entre 15 et 120 ans.", false);
        return;
    }

    if (!/^(70|75|76|77|78|33)[0-9]{7}$/.test(telephone)) {
        afficherMessage("Le numéro de téléphone est invalide.", false);
        return;
    }

    const nouveauMembre = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        prenom: prenom,
        nom: nom,
        age: age,
        telephone: telephone,
        cni: cni
    };

    membres.push(nouveauMembre);

    if (!sauvegarderMembres()) {
        membres.pop();
        return;
    }

    afficherMembres();
    formulaire.reset();

    afficherMessage("Le membre a été inscrit avec succès !", true);
});

// Supprimer un membre
function supprimerMembre(id) {
    const anciensMembres = membres;

    membres = membres.filter(function (membre) {
        return membre.id !== id;
    });

    if (!sauvegarderMembres()) {
        membres = anciensMembres;
        return;
    }

    afficherMembres();
    afficherMessage("Le membre a été supprimé.", true);
}

// Afficher un message
function afficherMessage(texte, succes) {
    message.textContent = texte;
    message.style.color = succes ? "#176b43" : "#b83232";
}

// Affichage initial
afficherMembres();
