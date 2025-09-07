<template>
  <div class="not-found text-center">
    <b-card class="not-found-card">
      <h1>404</h1>
      <h3>{{ $t('notFound.title') }}</h3>
      <p>{{ $t('notFound.message') }}</p>
      <b-button variant="primary" to="/">
        {{ $t('notFound.goHome') }}
      </b-button>
    </b-card>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'NotFoundPage'
})
</script>

<style lang="scss" scoped>
.not-found {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 70vh;
  
  .not-found-card {
    max-width: 500px;
    padding: 2rem;
    
    h1 {
      font-size: 5rem;
      color: #6c757d;
      margin-bottom: 1rem;
    }
  }
}
</style>
