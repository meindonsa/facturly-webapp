<script setup lang="ts">
import { RouterLink } from 'vue-router'
import LegalPage from '../components/LegalPage.vue'
import { CONTACT } from '../content'
</script>

<template>
  <LegalPage title="Conditions d’utilisation" updated-at="12/12/2026">
    <p>
      Les présentes conditions encadrent l’utilisation de Facturly, service en ligne de création et de suivi de factures en FCFA. En créant un compte, vous
      les acceptez.
    </p>

    <h2 id="compte">1. Création du compte et activation de l’organisation</h2>
    <p>
      L’inscription crée à la fois votre compte et votre organisation (votre commerce ou votre entreprise). Vous en devenez le propriétaire.
    </p>
    <p id="activation">
      <strong>Votre organisation est d’abord « en attente ».</strong> Notre équipe vérifie chaque nouvelle organisation avant de l’activer. Pendant cette
      période, vous pouvez vous connecter, compléter les informations de l’organisation et inviter votre équipe, mais vous ne pouvez pas encore créer de
      factures. Vous êtes prévenu dans l’application dès que l’organisation est active.
    </p>

    <h2>2. Rôles</h2>
    <ul>
      <li><strong>Propriétaire</strong> : gère les informations et le logo de l’organisation, invite, bloque ou retire les collaborateurs.</li>
      <li><strong>Collaborateur</strong> : crée et suit les factures de l’organisation qui l’a invité.</li>
    </ul>
    <p>Chaque personne utilise son propre accès. Vous êtes responsable de la confidentialité de votre mot de passe.</p>

    <h2>3. Factures</h2>
    <p>
      Une facture est créée en brouillon et reste modifiable tant qu’elle n’est pas payée. Une facture payée ou annulée ne peut plus être modifiée. Vous
      restez seul responsable du contenu de vos factures et de leur conformité aux règles fiscales qui vous concernent.
    </p>

    <h2>4. Abonnement</h2>
    <p>
      Certaines fonctionnalités nécessitent un abonnement en cours. À son expiration, l’organisation peut être désactivée jusqu’au renouvellement. Vos
      données sont conservées pendant cette période.
    </p>

    <h2>5. Suspension et suppression</h2>
    <p>
      Facturly peut suspendre une organisation ou un compte en cas d’usage frauduleux ou contraire aux présentes conditions. Les données supprimées sont
      retirées de l’application et conservées à des fins statistiques et légales, comme décrit dans la
      <RouterLink :to="{ name: 'privacy' }" class="font-medium text-primary-600 hover:underline">politique de confidentialité</RouterLink>.
    </p>

    <h2>6. Disponibilité</h2>
    <p>
      Le service peut être momentanément indisponible pendant une maintenance. Le site reste alors consultable et l’application rouvre à la fin de
      l’intervention.
    </p>

    <h2>7. Contact</h2>
    <p>Pour toute question : {{ CONTACT.email }}, {{ CONTACT.phone }}.</p>
  </LegalPage>
</template>
