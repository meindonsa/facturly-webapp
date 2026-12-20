<script setup lang="ts">
import BrandLogo from '@/shared/components/BrandLogo.vue'
import { CONTACT } from '../content'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-neutral-200 bg-white">
    <div class="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <BrandLogo />
          <p class="mt-3 max-w-xs text-sm text-neutral-500">La facturation simple pour les commerces et PME d’Afrique centrale.</p>
        </div>
        <nav aria-labelledby="footer-product">
          <h2 id="footer-product" class="text-sm font-semibold">Produit</h2>
          <ul class="mt-3 grid gap-2 text-sm text-neutral-500">
            <li><a href="/#fonctionnalites" class="hover:text-neutral-900">Fonctionnalités</a></li>
            <li><a href="/#tarifs" class="hover:text-neutral-900">Tarifs</a></li>
            <li><RouterLink :to="{ name: 'login' }" class="hover:text-neutral-900">Se connecter</RouterLink></li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-legal">
          <h2 id="footer-legal" class="text-sm font-semibold">Légal</h2>
          <ul class="mt-3 grid gap-2 text-sm text-neutral-500">
            <li><RouterLink :to="{ name: 'terms' }" class="hover:text-neutral-900">Conditions d’utilisation</RouterLink></li>
            <li><RouterLink :to="{ name: 'privacy' }" class="hover:text-neutral-900">Confidentialité</RouterLink></li>
          </ul>
        </nav>
        <div id="contact">
          <h2 class="text-sm font-semibold">Contact</h2>
          <address class="mt-3 grid gap-2 text-sm text-neutral-500 not-italic">
            <a :href="`mailto:${CONTACT.email}`" class="hover:text-neutral-900">{{ CONTACT.email }}</a>
            <a :href="`tel:${CONTACT.phone.replace(/\s/g, '')}`" class="hover:text-neutral-900">{{ CONTACT.phone }}</a>
          </address>
        </div>
      </div>
      <div class="mt-10 flex flex-wrap justify-between gap-2 border-t border-neutral-100 pt-6 text-sm text-neutral-400">
        <span>© {{ year }} Facturly</span><span>{{ CONTACT.city }}</span>
      </div>
    </div>
  </footer>
</template>
