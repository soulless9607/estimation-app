<template>
  <b-navbar fixed="top" class="custom-navbar">
    <b-container>
      <div class="navbar-content d-flex align-items-center justify-content-between w-100">
        <!-- Left section: Logo and primary navigation -->
        <div class="d-flex align-items-center">
          <!-- Logo -->
          <b-navbar-brand to="/" class="navbar-logo mr-4">
            <img 
              :src="logoImage" 
              alt="Project Estimation App"
              class="logo-image"
            />
          </b-navbar-brand>

          <div class="d-none d-md-flex primary-nav">
            <!-- Force links to be direct without any separators -->
            <div class="nav-item">
              <router-link to="/" class="nav-link" active-class="active">
                <i class="fas fa-clipboard-list me-1"></i>
                {{ $t('nav.projects') }}
              </router-link>
            </div>
            <div class="nav-item">
              <router-link to="/projects/new" class="nav-link" active-class="active">
                <i class="fas fa-plus-circle me-1"></i>
                {{ $t('nav.newProject') }}
              </router-link>
            </div>
          </div>
        </div>

        <div class="d-none d-md-block">
          <language-selector />
        </div>
      </div>
      
      <!-- Mobile toggle and menu -->
      <div class="d-md-none mobile-menu">
        <b-navbar-toggle target="nav-collapse-mobile">
          <i class="fas fa-bars"></i>
        </b-navbar-toggle>
        <b-collapse id="nav-collapse-mobile" is-nav>
          <b-navbar-nav>
            <b-nav-item to="/" class="mb-2">
              <i class="fas fa-clipboard-list me-2"></i>
              {{ $t('nav.projects') }}
            </b-nav-item>
            <b-nav-item to="/projects/new" class="mb-2">
              <i class="fas fa-plus-circle me-2"></i>
              {{ $t('nav.newProject') }}
            </b-nav-item>
            <language-selector class="mt-3" />
          </b-navbar-nav>
        </b-collapse>
      </div>
    </b-container>
  </b-navbar>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import LanguageSelector from './LanguageSelector.vue'
import logoImage from '../assets/images/logo.png'

export default defineComponent({
  name: 'NavBar',
  components: {
    LanguageSelector
  },
  setup() {
    return {
      logoImage
    }
  }
})
</script>
