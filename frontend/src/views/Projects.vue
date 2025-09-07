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
        >
          <b-icon icon="arrow-clockwise" :animation="loading ? 'spin' : ''"></b-icon>
        </b-button>
      </div>
      <b-button variant="primary" to="/projects/new">
        <b-icon icon="plus-circle" class="mr-1"></b-icon>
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
              <b-input-group-append>
                <b-button variant="outline-secondary" @click="searchQuery = ''">
                  <b-icon icon="x"></b-icon>
                </b-button>
              </b-input-group-append>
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
                  class="mr-2"
                  @click="viewProject(item)"
                  :title="$t('projects.view')"
                >
                  <b-icon icon="eye"></b-icon>
                </b-button>
                <b-button
                  variant="outline-secondary"
                  size="sm"
                  class="mr-2"
                  @click="editProject(item)"
                  :title="$t('projects.edit')"
                >
                  <b-icon icon="pencil"></b-icon>
                </b-button>
                <b-button
                  variant="outline-danger"
                  size="sm"
                  @click="confirmDelete(item)"
                  :title="$t('projects.delete')"
                >
                  <b-icon icon="trash"></b-icon>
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
import { useStore } from 'vuex'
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
        
        // Show error message
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch project data'
        showMessage(errorMessage, 'danger')
      } finally {
        store.commit('SET_PROJECTS_LOADING', false)
      }
    }
    
    // Call fetchData when component mounts
    onMounted(() => {
      // Load data from GraphQL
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
          variables: {
            id: projectToDelete.value.id
          }
        })
        
        // Update local store after successful deletion
        store.commit('DELETE_PROJECT', projectToDelete.value.id)
        
        // Show success message
        showMessage(t('messages.deleted'), 'success')
        
        // Refresh data to ensure we have the latest from the server
        fetchData()
      } catch (error) {
        // Handle error
        store.dispatch('handleError', error)
        showMessage(
          error instanceof Error ? error.message : 'Failed to delete project',
          'danger'
        )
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
}
</style>
