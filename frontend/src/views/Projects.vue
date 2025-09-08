<template>
  <div class="projects">
    <!-- Message alert for notifications -->
    <b-alert v-if="message" :variant="message.type" show dismissible @dismissed="message = null" class="mb-3">
      {{ message.text }}
    </b-alert>
    
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div class="d-flex align-items-center">
        <h1 class="mb-0 mr-2">{{ $t('projects.title') }}</h1>
        <b-button 
          variant="outline-secondary" 
          size="sm" 
          @click="fetchData" 
          :disabled="loading"
          title="Refresh data"
          class="d-flex align-items-center action-button ml-2"
        >
          <i class="fas fa-sync-alt action-icon" :class="{ 'fa-spin': loading }"></i>
        </b-button>
      </div>
      <b-button variant="primary" to="/projects/new" class="d-flex align-items-center">
        <b-icon 
          icon="plus-circle-fill" 
          font-scale="1.2" 
          class="mr-1"
          aria-label="Create"
        ></b-icon>
        {{ $t('projects.create') }}
      </b-button>
    </div>
    
    <b-card>
      <b-card-body>
        <!-- Search and filters -->
        <b-row class="mb-3">
          <b-col md="6">
            <b-input-group>
              <b-form-input
                v-model="searchQuery"
                :placeholder="$t('projects.search')"
                debounce="300"
              ></b-form-input>
            </b-input-group>
          </b-col>
          <b-col md="3">
            <b-form-select
              v-model="selectedCurrency"
              :options="currencyOptions"
              :placeholder="$t('forms.selectCurrency')"
            ></b-form-select>
          </b-col>
        </b-row>

        <!-- Projects table -->
        <b-overlay :show="loading" rounded>
          <template #overlay>
            <div class="text-center">
              <b-spinner variant="primary" label="Loading..."></b-spinner>
              <p class="mt-2">{{ $t('messages.loading') }}</p>
            </div>
          </template>
          
          <b-table
            :items="filteredProjects"
            :fields="fields"
            striped
            hover
            responsive
            show-empty
            :empty-text="$t('projects.noProjects')"
          >
            <!-- Custom formatted columns -->
            <template #cell(currency)="{ value }">
              {{ value }}
            </template>

            <template #cell(total)="{ item }">
              <span v-if="getProjectTotal(item.id)">
                {{ formatCurrency(getProjectTotal(item.id)?.grand_total || 0, item.currency) }}
              </span>
              <span v-else>-</span>
            </template>

            <template #cell(items_count)="{ item }">
              <span v-if="getProjectTotal(item.id)">
                {{ getProjectTotal(item.id)?.items_count || 0 }}
              </span>
              <span v-else>0</span>
            </template>

            <template #cell(actions)="{ item }">
              <div class="d-flex justify-content-center">
                <b-button
                  variant="outline-primary"
                  size="sm"
                  class="mr-2 action-button"
                  @click="viewProject(item)"
                  :title="$t('projects.view')"
                >
                  <i class="fas fa-eye action-icon"></i>
                </b-button>
                <b-button
                  variant="outline-secondary"
                  size="sm"
                  class="mr-2 action-button"
                  @click="editProject(item)"
                  :title="$t('projects.edit')"
                >
                  <i class="fas fa-pencil-alt action-icon"></i>
                </b-button>
                <b-button
                  variant="outline-danger"
                  size="sm"
                  class="action-button"
                  @click="confirmDelete(item)"
                  :title="$t('projects.delete')"
                >
                  <i class="fas fa-trash-alt action-icon"></i>
                </b-button>
              </div>
            </template>
          </b-table>
        </b-overlay>
      </b-card-body>
    </b-card>

    <!-- Delete confirmation modal -->
    <b-modal
      v-model="showDeleteModal"
      :title="$t('messages.confirm')"
      :ok-title="$t('projects.delete')"
      :cancel-title="$t('project.cancel')"
      ok-variant="danger"
      @ok="deleteProject"
    >
      <p>{{ $t('messages.confirmDelete') }}</p>
      <p class="font-weight-bold">{{ projectToDelete?.name }}</p>
    </b-modal>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { useStore } from '@/store'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import type { Project, ProjectTotal, Currency } from '@/types'
import { CURRENCIES } from '@/types'
import { DELETE_PROJECT } from '@/graphql/mutations'
import { useMutation } from '@vue/apollo-composable'

export default defineComponent({
  name: 'ProjectsPage',
  setup() {
    const store = useStore()
    const { t } = useI18n()
    const router = useRouter()
    
    // Message state for notifications
    const message = ref<{text: string, type: string} | null>(null)
    
    // Helper function to show messages
    const showMessage = (text: string, type: string = 'primary') => {
      message.value = { text, type }
      // Auto-dismiss after 5 seconds
      setTimeout(() => {
        message.value = null
      }, 5000)
    }
    
    // Show a custom toast alert
    const showToast = (message: string, type: 'success' | 'danger' = 'success') => {
      // Log for debugging
      console.log('Showing toast:', { message, type })
      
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
    
    // Table fields
    const fields = computed(() => [
      { key: 'name', label: t('projects.name'), sortable: true },
      { key: 'client_name', label: t('projects.client'), sortable: true },
      { key: 'currency', label: t('projects.currency'), sortable: true },
      { key: 'total', label: t('projects.total'), sortable: true },
      { key: 'items_count', label: t('projects.items'), sortable: true },
      { key: 'actions', label: t('projects.actions') }
    ])
    
    // Search and filter controls
    const searchQuery = ref('')
    const selectedCurrency = ref('')
    
    // Currency dropdown options
    const currencyOptions = computed(() => {
      const options = [{ value: '', text: t('forms.selectCurrency') }]
      return options.concat(
        CURRENCIES.map(curr => ({ value: curr.value, text: t(`currencies.${curr.value}`) }))
      )
    })
    
    // Loading state from store
    const loading = computed(() => store.getters.projectsLoading)
    
    // Load projects data from GraphQL
    const fetchData = async () => {
      try {
        // Show loading state
        store.commit('SET_PROJECTS_LOADING', true)
        
        console.log('Fetching projects data from GraphQL...')
        
        try {
          // Fetch projects first to debug any issues
          await store.dispatch('fetchProjects')
          console.log('Projects loaded successfully:', store.getters.allProjects.length)
          console.log('Projects data:', JSON.stringify(store.getters.allProjects))
        } catch (projectError) {
          console.error('Error fetching projects:', projectError)
        }
        
        try {
          // Then fetch totals
          await store.dispatch('fetchProjectTotals')
          console.log('Project totals loaded successfully:', store.getters.projectTotals.length)
          console.log('Totals data:', JSON.stringify(store.getters.projectTotals))
        } catch (totalsError) {
          console.error('Error fetching project totals:', totalsError)
        }
      } catch (error) {
        console.error('Error in fetchData:', error)
        store.dispatch('handleError', error)
        
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch project data'
        showMessage(errorMessage, 'danger')
      } finally {
        store.commit('SET_PROJECTS_LOADING', false)
      }
    }
    
    // Call fetchData when component mounts
    onMounted(() => {
      fetchData()
    })
    
    // Helper function to clean GraphQL objects by removing __typename and cloning
    const cleanGraphQLObjects = (items: any[]) => {
      return items.map(item => {
        const cleanItem = { ...item }
        // Delete __typename property if exists
        if ('__typename' in cleanItem) {
          delete cleanItem.__typename
        }
        return cleanItem
      })
    }
    
    // Access projects from store with GraphQL cleanup
    const projects = computed(() => {
      // Clean projects from GraphQL typename
      return cleanGraphQLObjects(store.getters.allProjects)
    })
    
    const projectTotals = computed(() => {
      // Clean project totals from GraphQL typename
      return cleanGraphQLObjects(store.getters.projectTotals)
    })
    
    // Get a specific project total
    const getProjectTotal = (projectId: string): ProjectTotal | undefined => {
      return projectTotals.value.find(t => t.project_id === projectId)
    }
    
    // Watch search query and update store filters
    watch(searchQuery, (newValue) => {
      store.commit('SET_PROJECT_FILTERS', { search: newValue })
    })
    
    // Watch currency and update store filters
    watch(selectedCurrency, (newValue) => {
      store.commit('SET_PROJECT_FILTERS', { currency: newValue })
    })
    
    // Get filtered projects from store getter with GraphQL cleanup
    const filteredProjects = computed(() => {
      return cleanGraphQLObjects(store.getters.filteredProjects)
    })
    
    // Delete project
    const projectToDelete = ref<Project | null>(null)
    const showDeleteModal = ref(false)
    
    const confirmDelete = (project: Project) => {
      projectToDelete.value = project
      showDeleteModal.value = true
    }
    
    const { mutate: deleteProjectMutation } = useMutation(DELETE_PROJECT)
    
    const deleteProject = async () => {
      if (!projectToDelete.value) return
      
      try {
        await deleteProjectMutation({
          id: projectToDelete.value.id
        })
        
        // Store the project name before removing it from the store
        const projectName = projectToDelete.value.name
        
        // Update local store after successful deletion
        store.commit('DELETE_PROJECT', projectToDelete.value.id)
        
        // Show toast notification
        showToast(t('projects.deleteSuccess', { name: projectName }), 'success')
        
        // Refresh data to ensure we have the latest from the server
        fetchData()
      } catch (error) {
        // Handle error
        store.dispatch('handleError', error)
        
        // Show error toast
        showToast(t('messages.errorOccurred'), 'danger')
      }
    }
    
    // Format currency
    const formatCurrency = (value: number, currency: Currency) => {
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency
      }).format(value)
    }

    // Navigation methods that clean GraphQL objects before routing
    const viewProject = (project: Project) => {
      // Extract only the needed properties to avoid __typename issues
      const cleanId = project.id
      router.push(`/projects/${cleanId}`)
    }
    
    const editProject = (project: Project) => {
      // Extract only the needed properties to avoid __typename issues
      const cleanId = project.id
      router.push(`/projects/${cleanId}/edit`)
    }
    
    return {
      fields,
      projects,
      filteredProjects,
      searchQuery,
      selectedCurrency,
      currencyOptions,
      loading,
      getProjectTotal,
      projectToDelete,
      showDeleteModal,
      confirmDelete,
      deleteProject,
      formatCurrency,
      fetchData,
      message,
      showMessage,
      showToast,
      viewProject,
      editProject
    }
  }
})
</script>

<style lang="scss" scoped>
.projects {
  .table-actions {
    white-space: nowrap;
  }
  
  .action-button {
    padding: 0.35rem;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    width: 32px;
    height: 32px;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 3px 5px rgba(0,0,0,0.1);
    }
    
    .action-icon {
      transition: all 0.2s ease;
    }
    
    &:hover .action-icon {
      transform: scale(1.15);
    }
  }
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
