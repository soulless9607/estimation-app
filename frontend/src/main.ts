import { createApp } from 'vue'
import { BootstrapVue3 } from 'bootstrap-vue-3'
import App from './App.vue'
import router from './router'
import store from './store'
import { apolloClient } from './apolo'
import { DefaultApolloClient } from '@vue/apollo-composable'
import i18n from './i18n'

// Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-vue-3/dist/bootstrap-vue-3.css'

// Crear la aplicación
const app = createApp(App)

// Provide Apollo client to the app
app.provide(DefaultApolloClient, apolloClient)

// Configurar plugins
app.use(store)
app.use(router)
app.use(i18n)
app.use(BootstrapVue3)

// Montar la aplicación
app.mount('#app')
