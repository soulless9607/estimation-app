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
import './assets/styles/main.scss'

// Font Awesome
import '@fortawesome/fontawesome-free/css/all.css'

const app = createApp(App)

app.provide(DefaultApolloClient, apolloClient)

app.use(store)
app.use(router)
app.use(i18n)
app.use(BootstrapVue3)

app.mount('#app')
