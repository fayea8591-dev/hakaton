
const formulaire = document.getElementById("formulaire-inscription");
const message = document.getElementById("message");

// Lire les membres déjà enregistrés
function lireMembres() {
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
        return [];
    }
}

// Afficher un message
function afficherMessage(texte, succes) {
    message.textContent = texte;
    message.style.color = succes ? "#176b43" : "#b83232";
}

// Traiter le formulaire
formulaire.addEventListener("submit", function (event) {
    event.preventDefault();

    const prenom = document.getElementById("prenom").value.trim();
    const nom = document.getElementById("nom").value.trim();
    const age = Number(document.getElementById("age").value);
    const telephone = document.getElementById("telephone").value.trim();
    const cni = document.getElementById("cni").value.trim();

    // Vérifier les informations
    if (!prenom || !nom || !telephone) {
        afficherMessage("Veuillez remplir tous les champs obligatoires.", false);
        return;
    }

    if (!Number.isInteger(age) || age < 15 || age > 120) {
        afficherMessage("Veuillez saisir un âge valide.", false);
        return;
    }

    if (!/^(70|75|76|77|78|33)[0-9]{7}$/.test(telephone)) {
        afficherMessage("Le numéro de téléphone est invalide.", false);
        return;
    }

    // Préparer le nouveau membre
    const membres = lireMembres();

    const nouveauMembre = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        prenom: prenom,
        nom: nom,
        age: age,
        telephone: telephone,
        cni: cni
    };

    membres.push(nouveauMembre);

    // Enregistrer les données dans le navigateur
    try {
        localStorage.setItem("adesq_membres", JSON.stringify(membres));
    } catch (erreur) {
        afficherMessage(
            "L'enregistrement a échoué. Vérifiez le stockage du navigateur.",
            false
        );
        return;
    }

    afficherMessage(
        "Inscription réussie ! Bienvenue dans l'association ADESQ.",
        true
    );

    formulaire.reset();
});
