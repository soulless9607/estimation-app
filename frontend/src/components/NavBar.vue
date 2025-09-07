<template>
  <b-navbar toggleable="lg" type="dark" variant="primary" fixed="top">
    <b-container>
      <b-navbar-brand to="/">{{ $t('nav.projects') }}</b-navbar-brand>

      <b-navbar-toggle target="nav-collapse"></b-navbar-toggle>

      <b-collapse id="nav-collapse" is-nav>
        <b-navbar-nav>
          <b-nav-item to="/projects">{{ $t('nav.projects') }}</b-nav-item>
        </b-navbar-nav>

        <b-navbar-nav class="ml-auto">
          <b-nav-item to="/projects/new" class="mr-3">
            <b-icon icon="plus-circle" class="mr-1"></b-icon>
            {{ $t('nav.newProject') }}
          </b-nav-item>
          <language-selector />
        </b-navbar-nav>
      </b-collapse>
    </b-container>
  </b-navbar>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import LanguageSelector from './LanguageSelector.vue'

export default defineComponent({
  name: 'NavBar',
  components: {
    LanguageSelector
  }
})
</script>

<style scoped lang="scss">
.navbar {
  margin-bottom: 2rem;
}
</style>
