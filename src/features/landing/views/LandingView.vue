<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AppPreview from '../components/AppPreview.vue'
import LandingFooter from '../components/LandingFooter.vue'
import LandingHeader from '../components/LandingHeader.vue'
import { FAQ, HERO, PLANS, TESTIMONIALS } from '../content'

const TEAM = [
  { initials: 'NO', bg: 'bg-primary-600' },
  { initials: 'JM', bg: 'bg-coral-500' },
  { initials: 'CM', bg: 'bg-navy-800' },
  { initials: '+2', bg: 'bg-primary-400' },
]
const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')
</script>

<template>
  <div class="min-h-dvh bg-white text-neutral-900">
    <!-- En-tête et accroche -->
    <div class="bg-gradient-to-b from-navy-900 to-navy-800 text-white">
      <LandingHeader dark />
      <header class="mx-auto max-w-6xl px-5 pt-10 pb-12 text-center sm:px-8 sm:pt-16 sm:pb-14">
        <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-medium">
          <i aria-hidden="true" class="bx bxs-star text-coral-500" />{{ HERO.badge }}
        </span>
        <h1 class="mx-auto mt-5 max-w-3xl text-4xl leading-[1.08] font-bold tracking-tight sm:text-[3.4rem]">
          {{ HERO.titleStart }} <span class="whitespace-nowrap text-coral-500">{{ HERO.titleAccent }}</span> {{ HERO.titleEnd }}
        </h1>
        <p class="mx-auto mt-5 max-w-xl text-lg text-primary-100">{{ HERO.text }}</p>
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <RouterLink :to="{ name: 'register' }" class="inline-flex h-12 items-center justify-center rounded-lg bg-coral-500 px-6 font-medium text-white hover:brightness-95">
            Essayer gratuitement
          </RouterLink>
          <RouterLink :to="{ name: 'login' }" class="inline-flex h-12 items-center justify-center rounded-lg border border-white/30 px-6 font-medium text-white hover:bg-white/10">
            Se connecter
          </RouterLink>
        </div>
      </header>
      <div class="relative mx-auto -mb-24 max-w-6xl px-5 sm:-mb-36 sm:px-8"><AppPreview /></div>
    </div>

    <main>
      <!-- Fonctionnalités -->
      <section id="fonctionnalites" class="scroll-mt-4 px-5 pt-36 pb-20 sm:px-8 sm:pt-52">
        <div class="mx-auto max-w-6xl">
          <div class="text-center">
            <h2 class="text-3xl font-bold tracking-tight">Pensé pour votre quotidien</h2>
            <p class="mt-3 text-lg text-neutral-500">Moins de temps sur la paperasse, plus de temps pour vos clients.</p>
          </div>
          <div class="mt-12 grid auto-rows-[minmax(190px,auto)] gap-4 md:grid-cols-3 md:gap-5">
            <div class="relative overflow-hidden rounded-2xl bg-neutral-50 p-7 md:col-span-2">
              <i aria-hidden="true" class="bx bx-receipt mb-3.5 block text-[1.6rem] text-primary-600" />
              <h3 class="text-lg font-semibold">Factures en une minute</h3>
              <p class="mt-2 max-w-sm text-neutral-500">Ajoutez vos articles et les frais de livraison : Facturly calcule le total en FCFA et numérote vos factures.</p>
              <!-- Mini facture d'illustration -->
              <div aria-hidden="true" class="absolute right-8 -bottom-12 hidden w-64 rotate-[-3deg] rounded-xl border border-neutral-200 bg-white p-4 text-xs shadow-xl lg:block">
                <div class="flex items-center justify-between"><span class="font-semibold">Boutique Akanda</span><span class="text-neutral-400">FAC-2026-0142</span></div>
                <div class="mt-3 grid gap-1.5 text-neutral-600">
                  <div class="flex justify-between"><span>Pagne wax 6 yards × 3</span><span>55 500</span></div>
                  <div class="flex justify-between"><span>Sac en raphia × 2</span><span>24 000</span></div>
                  <div class="flex justify-between"><span>Sandales cuir × 1</span><span>22 500</span></div>
                </div>
                <div class="mt-3 flex justify-between rounded-lg bg-primary-50 px-3 py-2 font-semibold text-navy-800"><span>Total</span><span>105 000 FCFA</span></div>
              </div>
            </div>
            <div class="rounded-2xl bg-navy-800 p-7 text-white">
              <i aria-hidden="true" class="bx bx-check-circle mb-3.5 block text-[1.6rem] text-coral-500" />
              <h3 class="text-lg font-semibold">Suivi des paiements</h3>
              <p class="mt-2 text-primary-100">Chaque facture a son statut, vous savez qui doit encore payer.</p>
              <div class="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
                <span class="rounded-full bg-neutral-100 px-2.5 py-0.5 text-neutral-600">Brouillon</span>
                <span class="rounded-full bg-success-50 px-2.5 py-0.5 text-success-700">Payée</span>
                <span class="rounded-full bg-danger-50 px-2.5 py-0.5 text-danger-700">Annulée</span>
              </div>
            </div>
            <div class="rounded-2xl bg-coral-50 p-7">
              <i aria-hidden="true" class="bx bx-group mb-3.5 block text-[1.6rem] text-coral-500" />
              <h3 class="text-lg font-semibold">Votre équipe</h3>
              <p class="mt-2 text-neutral-500">Invitez vos vendeurs par e-mail.</p>
              <div class="mt-5 flex" aria-hidden="true">
                <span v-for="(t, i) in TEAM" :key="t.initials" class="grid size-10 place-items-center rounded-full border-2 border-coral-50 text-xs font-semibold text-white" :class="[t.bg, i > 0 && '-ml-2']">{{ t.initials }}</span>
              </div>
            </div>
            <div class="rounded-2xl bg-neutral-50 p-7">
              <i aria-hidden="true" class="bx bx-line-chart mb-3.5 block text-[1.6rem] text-primary-600" />
              <h3 class="text-lg font-semibold">Chiffre d’affaires</h3>
              <p class="mt-2 text-neutral-500">Vos ventes mois par mois, et ce qu’il reste à encaisser.</p>
            </div>
            <div class="rounded-2xl bg-neutral-50 p-7">
              <i aria-hidden="true" class="bx bx-shield-quarter mb-3.5 block text-[1.6rem] text-primary-600" />
              <h3 class="text-lg font-semibold">Compte protégé</h3>
              <p class="mt-2 text-neutral-500">Double authentification par e-mail ou application.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Avis -->
      <section class="px-5 pb-20 sm:px-8">
        <div class="mx-auto max-w-6xl">
          <h2 class="text-center text-3xl font-bold tracking-tight">Ils facturent avec Facturly</h2>
          <div class="mt-11 grid gap-5 md:grid-cols-3">
            <figure v-for="t in TESTIMONIALS" :key="t.name" class="rounded-2xl border border-neutral-200 p-6">
              <div class="mb-2.5 text-coral-500" :aria-label="`${t.stars} sur 5`">
                <i v-for="s in 5" :key="s" aria-hidden="true" class="bx" :class="s <= t.stars ? 'bxs-star' : 'bx-star'" />
              </div>
              <blockquote class="text-[15px]">« {{ t.quote }} »</blockquote>
              <figcaption class="mt-5 flex items-center gap-2.5 text-sm">
                <span aria-hidden="true" class="grid size-9 place-items-center rounded-full bg-primary-50 font-semibold text-primary-600">{{ initials(t.name) }}</span>
                <span><b class="block">{{ t.name }}</b><span class="text-neutral-500">{{ t.role }}</span></span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <!-- Tarifs -->
      <section id="tarifs" class="scroll-mt-4 bg-neutral-50 px-5 py-20 sm:px-8">
        <div class="mx-auto max-w-6xl">
          <div class="text-center">
            <span class="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-[13px] font-medium text-primary-600"><i aria-hidden="true" class="bx bx-purchase-tag" />Tarifs</span>
            <h2 class="mt-3.5 text-3xl font-bold tracking-tight">Un prix simple, en FCFA</h2>
            <p class="mt-3 text-lg text-neutral-500">Commencez gratuitement, passez à l’offre supérieure quand votre activité grandit.</p>
          </div>
          <div class="mt-12 grid gap-5 md:grid-cols-3">
            <div
              v-for="plan in PLANS"
              :key="plan.name"
              class="relative flex flex-col rounded-2xl border bg-white p-7"
              :class="plan.highlight ? 'border-primary-600 shadow-[0_16px_40px_rgba(24,95,165,0.14)]' : 'border-neutral-200'"
            >
              <span v-if="plan.highlight" class="absolute -top-3 left-7 rounded-full bg-coral-500 px-2.5 py-0.5 text-xs font-semibold text-white">Le plus choisi</span>
              <h3 class="font-semibold">{{ plan.name }}</h3>
              <div class="mt-3.5 text-3xl font-bold tracking-tight">{{ plan.price }} <small v-if="plan.period" class="text-sm font-medium text-neutral-500">{{ plan.period }}</small></div>
              <div class="text-neutral-500">{{ plan.text }}</div>
              <ul class="mt-6 mb-7 grid flex-1 content-start gap-2.5 text-[15px] text-neutral-700">
                <li v-for="f in plan.features" :key="f" class="flex items-start gap-2"><i aria-hidden="true" class="bx bx-check text-lg text-primary-600" />{{ f }}</li>
              </ul>
              <a
                v-if="plan.cta === 'Nous contacter'"
                href="#contact"
                class="inline-flex h-11 items-center justify-center rounded-lg border border-neutral-200 font-medium hover:bg-neutral-50"
              >{{ plan.cta }}</a>
              <RouterLink
                v-else
                :to="{ name: 'register' }"
                class="inline-flex h-11 items-center justify-center rounded-lg font-medium"
                :class="plan.highlight ? 'bg-primary-600 text-white hover:bg-primary-700' : 'border border-neutral-200 hover:bg-neutral-50'"
              >{{ plan.cta }}</RouterLink>
            </div>
          </div>
          <p class="mt-6 text-center text-sm text-neutral-400">Tarifs donnés à titre d’exemple.</p>
        </div>
      </section>

      <!-- FAQ -->
      <section id="faq" class="scroll-mt-4 px-5 py-20 sm:px-8">
        <div class="mx-auto max-w-3xl">
          <h2 class="text-center text-3xl font-bold tracking-tight">Questions fréquentes</h2>
          <div class="mt-10">
            <details v-for="(item, i) in FAQ" :key="item.q" class="group border-b border-neutral-200 py-5" :open="i === 0">
              <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                {{ item.q }}
                <i aria-hidden="true" class="bx bx-plus text-xl text-neutral-400 transition group-open:rotate-45" />
              </summary>
              <p class="mt-2 text-neutral-500">{{ item.a }}</p>
            </details>
          </div>
        </div>
      </section>

      <!-- Appel final -->
      <section class="bg-navy-900 px-5 py-20 text-center text-white sm:px-8">
        <h2 class="text-2xl font-bold tracking-tight sm:text-4xl">Votre première facture vous attend</h2>
        <p class="mt-2.5 mb-7 text-primary-100">Gratuit pour commencer, sans installation.</p>
        <RouterLink :to="{ name: 'register' }" class="inline-flex h-12 items-center rounded-lg bg-coral-500 px-6 font-medium text-white hover:brightness-95">Créer mon compte</RouterLink>
      </section>
    </main>

    <LandingFooter />
  </div>
</template>
