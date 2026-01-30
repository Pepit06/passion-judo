// On définit les variables globales pour y avoir accès partout
let carteDefaut;
let popupZoom;
let imagePopupZoom;

// On attend que le code HTML soit chargé
document.addEventListener('DOMContentLoaded', function () {
  // On sauvegarde la popup de zoom au chargement de la page
  popupZoom = document.querySelector('#popup-zoom');
  imagePopupZoom = document.querySelector('#image-popup-zoom');

  // On sauvegarde la carte par défaut au chargement de la page
  sauvegarderCarte();

  // On récupère le contenu des sources et on les affiche :
  chargerSources();

  // Charger les sources de contribution
  document.querySelector('#envoyer').addEventListener('click', function () {
    envoyerContribution();
  });

  // On ajouter l'évènement pour fermer la popup de zoom
  popupZoom
    .querySelector('.fermer-popup-zoom')
    .addEventListener('click', function () {
      // On cache la popup de zoom
      popupZoom.classList.remove('active');
    });
});

function sauvegarderCarte() {
  // On récupère la carte par défaut
  const carteElement = document.querySelector('#carte-defaut');

  // On clone la carte pour la garder en mémoire
  carteDefaut = carteElement.cloneNode(true);

  // On supprime la carte originale du HTML
  carteElement.remove();

  // Retirer l'id de la carte
  carteDefaut.removeAttribute('id');
}

function chargerSources() {
  // On récupère le contenu du fichier JSON
  fetch('data/sources.json')
    .then((response) => response.json())
    .then((data) => {
      // On parcourt les sources
      data.forEach((source) => {
        // On ajoute la carte au contenu
        ajouterCarte(source);
      });
    })
    .catch((error) => {
      console.error('Erreur lors du chargement des sources:', error);
    });
}

function verifierEmail(email) {
  // On vérifie le format de l'email avec une regex
  if (!/^[^\s@]+@[^\s@]+.[^\s@]+$/.test(email)) {
    return alert('Veuillez entrer une adresse email valide');
  }

  return true;
}

function verifierURL(url) {
  // On vérifie le format de l'URL avec une regex
  if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/.test(url)) {
    return alert('Veuillez entrer une URL valide');
  }

  return true;
}

function verifierChamps(titre, image, description, auteur, email) {
  // On vérifie que tous les champs sont remplis
  if (!titre || !image || !description || !auteur || !email) {
    return alert('Veuillez remplir tous les champs');
  }

  if (!verifierURL(image)) {
    return false;
  }

  if (!verifierEmail(email)) {
    return false;
  }

  return true;
}

function envoyerContribution() {
  // On récupère les valeurs des inputs
  const titre = document.querySelector('#titre').value.trim();
  const image = document.querySelector('#image').value.trim();
  const description = document.querySelector('#description').value.trim();
  const auteur = document.querySelector('#auteur').value.trim();
  const email = document.querySelector('#email').value.trim();

  // On encode les valeurs
  const emailEncode = encodeURIComponent(email);

  // On vérifie les champs, si un des champs est invalide, on affiche une alerte
  const verif = verifierChamps(titre, image, description, auteur, email);
  if (!verif) {
    return false;
  }

  // On crée le message à envoyer à l'API
  const messageObjet = {
    titre: titre,
    image: image,
    description: description,
    auteur: auteur,
    source: `mailto:${email}`,
  };

  // On transforme le message en texte pour l'envoyer à l'API
  const message = JSON.stringify(messageObjet);

  // On encode le message et on l'envoie à l'API
  const apiUrl = `https://gambette.butmmi.o2switch.site/api.php?login=boisseausable&email=${emailEncode}&message=${message}&format=json`;
  

  // On récupère le contenu des contributions déjà faites via l'API
  fetch(apiUrl)
    .then((response) => response.json())
    .then((data) => {
      if (data.status !== 'success') {
        // On affiche une alerte d'erreur
        alert("Erreur lors de l'envoi de la contribution");
        return console.error(data);
      } else {
        // On ajoute la carte à la liste
        ajouterCarte(messageObjet);
      }
    });
}

function ajouterCarte(source) {
  // On clone la carte par défaut
  const carte = carteDefaut.cloneNode(true);

  // On remplis le contenu de la carte avec les données de la source
  carte.querySelector('.carte-titre').textContent = source.titre;
  carte.querySelector('.carte-image').src = source.image;
  carte.querySelector('.carte-description').textContent = source.description;
  carte.querySelector('.carte-source').href = source.source;
  carte.querySelector(
    '.carte-source'
  ).textContent = `Source : ${source.auteur}`;

  // On ajoute la carte au contenu
  document.querySelector('.contenu').appendChild(carte);

  // On ajoute le gestionnaire d'événements pour le zoom sur l'image
  carte
    .querySelector('.carte-image-zoom')
    .addEventListener('click', function () {
      // On affiche la popup de zoom
      popupZoom.classList.add('active');

      // On affiche l'image dans la popup
      imagePopupZoom.src = source.image;
      imagePopupZoom.alt = source.titre;
    });
}
