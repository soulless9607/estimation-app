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
            >
              {{ $t('project.cancel') }}
            </b-button>
            
            <b-button
              type="submit"
              variant="primary"
              :disabled="!isFormValid"
            >
              {{ isEditing ? $t('project.save') : $t('projects.create') }}
            </b-button>
          </div>
        </b-form>
      </b-card>
    </b-overlay>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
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
          
          if (result.data?.update_projects_by_pk) {
            // Update store
            store.commit('UPDATE_PROJECT', result.data.update_projects_by_pk)
            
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
          
          if (result.data?.insert_projects_one) {
            // Add to store
            store.commit('ADD_PROJECT', result.data.insert_projects_one)
            
            // Navigate to project detail
            router.push(`/projects/${result.data.insert_projects_one.id}`)
          }
        }
      } catch (error) {
        store.dispatch('handleError', error)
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
