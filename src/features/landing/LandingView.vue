<script setup lang="ts">
import BrandLogo from '@/shared/components/BrandLogo.vue'
import AppButton from '@/shared/components/AppButton.vue'

// Landing provisoire : le design final sera choisi parmi les maquettes A, B et C
</script>

<template>
  <div class="min-h-dvh bg-primary-50">
    <header class="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-8">
      <BrandLogo />
      <div class="flex items-center gap-2">
        <AppButton :to="{ name: 'login' }" variant="ghost">Se connecter</AppButton>
        <AppButton :to="{ name: 'register' }" class="hidden sm:inline-flex">Créer un compte</AppButton>
      </div>
    </header>
    <main class="mx-auto max-w-3xl px-5 pt-20 pb-24 text-center sm:pt-28">
      <h1 class="text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl">La facturation simple pour votre commerce</h1>
      <p class="mx-auto mt-5 max-w-xl text-lg text-neutral-600">Créez vos factures en FCFA, suivez chaque paiement et travaillez en équipe, sur ordinateur comme sur téléphone.</p>
      <div class="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
        <AppButton :to="{ name: 'register' }" block icon="bx-right-arrow-alt">Créer mon compte gratuit</AppButton>
        <AppButton :to="{ name: 'login' }" variant="outline" block>J’ai déjà un compte</AppButton>
      </div>
    </main>
  </div>
</template>
