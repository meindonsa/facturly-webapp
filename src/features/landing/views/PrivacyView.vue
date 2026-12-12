<script setup lang="ts">
import LegalPage from '../components/LegalPage.vue'
import { CONTACT } from '../content'
</script>

<template>
  <LegalPage title="Politique de confidentialité" updated-at="12/12/2026">
    <p>Cette page explique quelles données Facturly enregistre, pourquoi, et comment vous pouvez agir dessus.</p>

    <h2>1. Données enregistrées</h2>
    <ul>
      <li>Votre compte : prénom, nom, adresse e-mail et mot de passe (stocké sous forme chiffrée, jamais en clair).</li>
      <li>Votre organisation : nom, coordonnées, logo et abonnement.</li>
      <li>Vos factures : clients, articles, montants et statuts.</li>
      <li>Vos connexions : appareil, navigateur et adresse IP, pour afficher vos appareils connectés et protéger votre compte.</li>
    </ul>

    <h2>2. Utilisation</h2>
    <p>
      Ces données servent uniquement à faire fonctionner le service : vous connecter, produire vos factures, vous envoyer les e-mails utiles (code de
      connexion, invitation, mot de passe oublié) et établir des statistiques globales et anonymes sur l’usage de la plateforme.
    </p>

    <h2>3. Qui voit vos données</h2>
    <p>
      Les factures d’une organisation ne sont visibles que par ses membres. L’équipe Facturly peut les consulter pour l’assistance et le contrôle du
      service, sans jamais les modifier. Vos données ne sont ni vendues ni cédées.
    </p>

    <h2>4. Conservation</h2>
    <p>
      Les éléments supprimés dans l’application (factures, comptes, organisations) en disparaissent immédiatement mais sont conservés en base pour les
      statistiques et les obligations légales.
    </p>

    <h2>5. Sécurité</h2>
    <p>
      Les échanges sont chiffrés. Vous pouvez activer la double authentification et déconnecter à distance un appareil depuis votre profil.
    </p>

    <h2>6. Vos droits</h2>
    <p>Pour consulter, corriger ou demander la suppression de vos données : {{ CONTACT.email }}.</p>
  </LegalPage>
</template>
