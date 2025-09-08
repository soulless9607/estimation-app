<template>
  <div class="project-form">
    <h1>{{ isEditing ? $t('projects.edit') : $t('projects.create') }}</h1>
    
    <b-overlay :show="loading" rounded>
      <template #overlay>
        <div class="text-center">
          <b-spinner variant="primary" label="Loading..."></b-spinner>
          <p class="mt-2">{{ $t('messages.loading') }}</p>
        </div>
      </template>
      
      <b-card>
        <b-form @submit.prevent="submitForm">
          <b-form-group :label="$t('forms.projectName')" label-for="name-input">
            <b-form-input
              id="name-input"
              v-model="form.name"
              :state="validationState.name"
              @blur="validateField('name')"
              required
            ></b-form-input>
            <b-form-invalid-feedback v-if="!validationState.name">
              {{ $t('forms.required') }}
            </b-form-invalid-feedback>
          </b-form-group>
          
          <b-form-group :label="$t('forms.clientName')" label-for="client-input">
            <b-form-input
              id="client-input"
              v-model="form.client_name"
            ></b-form-input>
          </b-form-group>
          
          <b-form-group :label="$t('forms.selectCurrency')" label-for="currency-input">
            <b-form-select
              id="currency-input"
              v-model="form.currency"
              :options="currencyOptions"
              :state="validationState.currency"
              @blur="validateField('currency')"
              required
            ></b-form-select>
            <b-form-invalid-feedback v-if="!validationState.currency">
              {{ $t('forms.required') }}
            </b-form-invalid-feedback>
          </b-form-group>
          
          <div class="d-flex justify-content-between">
            <b-button
              variant="outline-secondary"
              @click="$router.back()"
              class="d-flex align-items-center"
            >
              <i class="fas fa-arrow-left me-2"></i>
              {{ $t('project.cancel') }}
            </b-button>
            
            <b-button
              type="submit"
              variant="primary"
              :disabled="!isFormValid"
              class="d-flex align-items-center"
            >
              <i class="fas" :class="isEditing ? 'fa-save me-2' : 'fa-plus-circle me-2'"></i>
              {{ isEditing ? $t('project.save') : $t('projects.create') }}
            </b-button>
          </div>
        </b-form>
      </b-card>
    </b-overlay>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from '@/store'
import { useI18n } from 'vue-i18n'
import { useMutation, useQuery } from '@vue/apollo-composable'
import { GET_PROJECT_BY_ID } from '@/graphql/queries'
import { CREATE_PROJECT, UPDATE_PROJECT } from '@/graphql/mutations'
import type { CreateProjectInput } from '@/types'
import { CURRENCIES } from '@/types'
import { v4 as uuidv4 } from 'uuid'

export default defineComponent({
  name: 'ProjectFormPage',
  props: {
    id: {
      type: String,
      required: false,
      default: null
    }
  },
  setup(props) {
    const router = useRouter()
    const store = useStore()
    const { t } = useI18n()
    
    // Form state
    const form = reactive<CreateProjectInput>({
      name: '',
      client_name: '',
      currency: 'COP'
    })
    
    const validationState = reactive({
      name: null as boolean | null,
      currency: null as boolean | null
    })
    
    const isFormValid = computed(() => {
      return validationState.name !== false && 
             validationState.currency !== false &&
             form.name !== '' &&
             form.currency !== ''
    })
    
    const validateField = (field: string) => {
      if (field === 'name') {
        validationState.name = form.name.trim() !== ''
      } else if (field === 'currency') {
        validationState.currency = form.currency !== ''
      }
    }
    
    // Determine if we're editing or creating a new project
    const isEditing = computed(() => !!props.id)
    
    // Currency options for dropdown
    const currencyOptions = computed(() => {
      return CURRENCIES.map(curr => ({
        value: curr.value,
        text: t(`currencies.${curr.value}`)
      }))
    })
    
    // For editing: fetch existing project data
    const { result: projectResult, loading: projectLoading } = useQuery(
      GET_PROJECT_BY_ID,
      { id: props.id },
      { enabled: isEditing.value }
    )
    
    // Watch for project data and populate form
    watch(projectResult, value => {
      if (value?.projects_by_pk) {
        form.name = value.projects_by_pk.name
        form.client_name = value.projects_by_pk.client_name || ''
        form.currency = value.projects_by_pk.currency
      }
    })
    
    // GraphQL mutations
    const { mutate: createProjectMutation, loading: createLoading } = 
      useMutation(CREATE_PROJECT)
      
    const { mutate: updateProjectMutation, loading: updateLoading } = 
      useMutation(UPDATE_PROJECT)
    
    // Loading state
    const loading = computed(() => 
      projectLoading.value || createLoading.value || updateLoading.value
    )
    
    // Show a custom alert
    const showAlert = (message: string, type: 'success' | 'danger' = 'success') => {
      // Log for debugging
      console.log('Showing alert:', { message, type })
      
      // Remove any existing alerts
      const existingAlerts = document.querySelectorAll('.custom-alert')
      existingAlerts.forEach(alert => {
        document.body.removeChild(alert)
      })
      
      // Create a custom alert element
      const alertDiv = document.createElement('div')
      alertDiv.className = `custom-alert alert alert-${type}`
      alertDiv.id = `alert-${type}-${Date.now()}`
      
      const title = type === 'success' ? t('messages.success') : t('messages.error')
      
      alertDiv.innerHTML = `
        <div class="alert-content">
          <strong>${title}</strong>
          <p>${message}</p>
        </div>
      `
      document.body.appendChild(alertDiv)
      
      // Display animation
      setTimeout(() => {
        alertDiv.classList.add('show')
      }, 10)
      
      // Auto-remove after 5 seconds
      setTimeout(() => {
        alertDiv.classList.remove('show')
        setTimeout(() => {
          document.body.removeChild(alertDiv)
        }, 300)
      }, 5000)
    }
    
    // Form submission
    const submitForm = async () => {
      // Validate all fields
      validateField('name')
      validateField('currency')
      
      if (!isFormValid.value) return
      
      try {
        if (isEditing.value && props.id) {
          // Update existing project
          const result = await updateProjectMutation({
            id: props.id,
            changes: {
              name: form.name,
              client_name: form.client_name || null,
              currency: form.currency
            }
          })
          
          if (result?.data?.update_projects_by_pk) {
            // Update store
            store.commit('UPDATE_PROJECT', result.data.update_projects_by_pk)
            
            // Show success message
            const message = t('projects.updateSuccess', { name: form.name })
            showAlert(message, 'success')
            
            // Navigate back to project detail
            router.push(`/projects/${props.id}`)
          }
        } else {
          // Create new project
          const newId = uuidv4()
          const result = await createProjectMutation({
            project: {
              id: newId,
              name: form.name,
              client_name: form.client_name || null,
              currency: form.currency
            }
          })
          
          if (result?.data?.insert_projects_one) {
            // Add to store
            store.commit('ADD_PROJECT', result.data.insert_projects_one)
            
            // Show success message
            const message = t('projects.createSuccess', { name: form.name })
            showAlert(message, 'success')
            
            // Navigate to project detail
            router.push(`/projects/${result.data.insert_projects_one.id}`)
          }
        }
      } catch (error) {
        // Log the detailed error for developers
        console.error('Project form error:', error)
        
        // Dispatch to store for global error handling
        store.dispatch('handleError', error)
        
        // Show user-friendly error message
        showAlert(t('messages.errorOccurred'), 'danger')
      }
    }
    
    return {
      form,
      validationState,
      isFormValid,
      validateField,
      isEditing,
      currencyOptions,
      loading,
      submitForm
    }
  }
})
</script>

<style lang="scss" scoped>
.project-form {
  max-width: 800px;
  margin: 0 auto;
}
</style>

<style>
.custom-alert {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 15px 20px;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 9999;
  transform: translateY(100px);
  opacity: 0;
  transition: all 0.3s ease;
}

.custom-alert.show {
  transform: translateY(0);
  opacity: 1;
}

/* Override Bootstrap styles to ensure our colors are applied */
.custom-alert.alert-success {
  background-color: #d4edda;
  border-color: #c3e6cb;
  color: #155724;
}

.custom-alert.alert-danger {
  background-color: #f8d7da;
  border-color: #f5c6cb;
  color: #721c24;
}

.alert-content {
  display: flex;
  flex-direction: column;
}

.alert-content strong {
  margin-bottom: 5px;
}
</style>
