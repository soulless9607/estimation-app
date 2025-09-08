<template>
  <div class="language-selector">
    <b-dropdown id="language-dropdown" right>
      <template #button-content>
        <i class="fas fa-globe me-1"></i>
        {{ currentLanguageLabel }}
      </template>
      <b-dropdown-item @click="changeLanguage('es')">
        <i class="fas fa-flag me-2"></i>
        <span :class="{ 'fw-bold': currentLanguage === 'es' }">Español</span>
      </b-dropdown-item>
      <b-dropdown-item @click="changeLanguage('en')">
        <i class="fas fa-flag me-2"></i>
        <span :class="{ 'fw-bold': currentLanguage === 'en' }">English</span>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'

export default defineComponent({
  name: 'LanguageSelector',
  setup() {
    const store = useStore()
    const i18n = useI18n()
    
    const currentLanguage = computed(() => store.getters.currentLanguage)
    
    const currentLanguageLabel = computed(() => {
      return currentLanguage.value === 'es' ? 'Español' : 'English'
    })
    
    const changeLanguage = (lang: 'es' | 'en') => {
      store.dispatch('setLanguage', lang)
      i18n.locale.value = lang
    }
    
    return {
      currentLanguage,
      currentLanguageLabel,
      changeLanguage
    }
  }
})
</script>

<style scoped lang="scss">
.language-selector {
  margin: 0 10px;
}
</style>
