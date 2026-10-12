/**
 /** Helper pour les fonctions  reutilisable pour moi 
  *@author livraison@gmail.com <livraison@gmail.com>
  *@date 22/03/2024
  */

export const currentManagerError = (element) => {
  for (const key in element) {
    const currentFind = element[key];
    if (element.hasOwnProperty(key)) {
      return `${key} ${currentFind}`;
    }
  }
};

export const API_KEY_MAPTILER = "yQAheNcmc5A208ExRJ62";
export const API_KEY = "yQAheNcmc5A208ExRJ62";

