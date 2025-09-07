<template>
  <div id="app">
    <nav-bar />
    <b-container class="main-container">
      <b-alert
        v-if="error"
        show
        variant="danger"
        dismissible
        @dismissed="clearError"
      >
        {{ error }}
      </b-alert>
      <router-view />
    </b-container>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import NavBar from './components/NavBar.vue'
import { apolloClient } from './apolo'
import { GET_ALL_PROJECTS } from './graphql/queries'

export default defineComponent({
  name: 'App',
  components: {
    NavBar
  },
  setup() {
    const store = useStore()
    
    // Load language preference from local storage on app startup
    onMounted(() => {
      store.dispatch('loadLanguage')
      
      // Test GraphQL connection
      console.log('Testing GraphQL connection...')
      try {
        apolloClient.query({
          query: GET_ALL_PROJECTS,
        }).then(result => {
          console.log('GraphQL test successful:', result)
          if (result.data?.projects) {
            console.log('Projects count:', result.data.projects.length)
          }
        }).catch(error => {
          console.error('GraphQL test failed:', error)
          store.commit('SET_ERROR', `GraphQL Error: ${error.message}`)
        })
      } catch (error) {
        console.error('GraphQL test exception:', error)
        store.commit('SET_ERROR', `GraphQL Exception: ${error instanceof Error ? error.message : String(error)}`)
      }
    })
    
    const error = computed(() => store.state.app.error)
    
    const clearError = () => {
      store.commit('SET_ERROR', null)
    }
    
    return {
      error,
      clearError
    }
  }
})
</script>

<style lang="scss">
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  
  .main-container {
    padding-top: 100px;
    padding-bottom: 40px;
    background-color: #fff;
  }
  
  h1, h2, h3 {
    margin-bottom: 1.5rem;
  }
}
</style>
