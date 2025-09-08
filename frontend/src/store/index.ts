import { createStore } from 'vuex'
import type { ActionContext } from 'vuex'
import type { 
  AppState, 
  Project, 
  EstimateItem, 
  ProjectTotal, 
  ProjectFilters,
  ItemFilters 
} from '@/types'

// Define root state interface
export interface RootState {
  app: AppState
  projects: {
    list: Project[]
    current: Project | null
    totals: ProjectTotal[]
    loading: boolean
    error: string | null
    filters: ProjectFilters
  }
  items: {
    list: EstimateItem[]
    loading: boolean
    error: string | null
    filters: ItemFilters
  }
}

const store = createStore<RootState>({
  state: {
    app: {
      loading: false,
      error: null,
      currentProject: null,
      selectedLanguage: 'es'
    },
    projects: {
      list: [],
      current: null,
      totals: [],
      loading: false,
      error: null,
      filters: {}
    },
    items: {
      list: [],
      loading: false,
      error: null,
      filters: {}
    }
  },

  getters: {
    // App getters
    isLoading: (state: RootState) => state.app.loading,
    currentLanguage: (state: RootState) => state.app.selectedLanguage,
    
    // Project getters
    allProjects: (state: RootState) => state.projects.list,
    currentProject: (state: RootState) => state.projects.current,
    projectsLoading: (state: RootState) => state.projects.loading,
    
    filteredProjects: (state: RootState) => {
      let filtered = state.projects.list
      
      if (state.projects.filters.search) {
        const search = state.projects.filters.search.toLowerCase()
        filtered = filtered.filter((p: Project) => 
          p.name.toLowerCase().includes(search) ||
          p.client_name?.toLowerCase().includes(search) || false
        )
      }
      
      if (state.projects.filters.currency) {
        filtered = filtered.filter((p: Project) => p.currency === state.projects.filters.currency)
      }
      
      return filtered
    },

    projectTotals: (state: RootState) => state.projects.totals,
    
    getProjectTotal: (state: RootState) => (projectId: string) => {
      return state.projects.totals.find((t: ProjectTotal) => t.project_id === projectId)
    },

    // Item getters
    allItems: (state: RootState) => state.items.list,
    itemsLoading: (state: RootState) => state.items.loading,
    
    filteredItems: (state: RootState) => {
      let filtered = state.items.list
      
      if (state.items.filters.search) {
        const search = state.items.filters.search.toLowerCase()
        filtered = filtered.filter((i: EstimateItem) => 
          i.description.toLowerCase().includes(search) ||
          i.category?.toLowerCase().includes(search) || false
        )
      }
      
      if (state.items.filters.category) {
        filtered = filtered.filter((i: EstimateItem) => i.category === state.items.filters.category)
      }
      
      return filtered
    },

    currentProjectItems: (state: RootState) => {
      if (!state.projects.current) return []
      return state.items.list.filter((item: EstimateItem) => item.project_id === state.projects.current!.id)
    }
  },

  mutations: {
    // App mutations
    SET_LOADING(state: RootState, loading: boolean) {
      state.app.loading = loading
    },
    
    SET_ERROR(state: RootState, error: string | null) {
      state.app.error = error
    },
    
    SET_LANGUAGE(state: RootState, language: 'es' | 'en') {
      state.app.selectedLanguage = language
    },

    // Project mutations
    SET_PROJECTS(state: RootState, projects: Project[]) {
      state.projects.list = projects
    },
    
    SET_CURRENT_PROJECT(state: RootState, project: Project | null) {
      state.projects.current = project
      state.app.currentProject = project
    },
    
    SET_PROJECTS_LOADING(state: RootState, loading: boolean) {
      state.projects.loading = loading
    },
    
    SET_PROJECTS_ERROR(state: RootState, error: string | null) {
      state.projects.error = error
    },
    
    ADD_PROJECT(state: RootState, project: Project) {
      // Create a new array instead of modifying the existing one
      state.projects.list = [...state.projects.list, project]
    },
    
    UPDATE_PROJECT(state: RootState, project: Project) {
      // Create a new array with the updated project
      state.projects.list = state.projects.list.map((p: Project) => 
        p.id === project.id ? project : p
      )
      
      // Update the current project if it's the one being updated
      if (state.projects.current?.id === project.id) {
        state.projects.current = project
      }
    },
    
    DELETE_PROJECT(state: RootState, projectId: string) {
      state.projects.list = state.projects.list.filter((p: Project) => p.id !== projectId)
      if (state.projects.current?.id === projectId) {
        state.projects.current = null
      }
    },

    SET_PROJECT_TOTALS(state: RootState, totals: ProjectTotal[]) {
      state.projects.totals = totals
    },
    
    SET_PROJECT_FILTERS(state: RootState, filters: ProjectFilters) {
      state.projects.filters = { ...state.projects.filters, ...filters }
    },

    // Item mutations
    SET_ITEMS(state: RootState, items: EstimateItem[]) {
      state.items.list = items
    },
    
    SET_ITEMS_LOADING(state: RootState, loading: boolean) {
      state.items.loading = loading
    },
    
    SET_ITEMS_ERROR(state: RootState, error: string | null) {
      state.items.error = error
    },
    
    ADD_ITEM(state: RootState, item: EstimateItem) {
      state.items.list.push(item)
    },
    
    UPDATE_ITEM(state: RootState, item: EstimateItem) {
      const index = state.items.list.findIndex((i: EstimateItem) => i.id === item.id)
      if (index !== -1) {
        state.items.list.splice(index, 1, item)
      }
    },
    
    DELETE_ITEM(state: RootState, itemId: string) {
      state.items.list = state.items.list.filter((i: EstimateItem) => i.id !== itemId)
    },
    
    SET_ITEM_FILTERS(state: RootState, filters: ItemFilters) {
      state.items.filters = { ...state.items.filters, ...filters }
    }
  },

  actions: {
    // App actions
    setLanguage({ commit }: ActionContext<RootState, RootState>, language: 'es' | 'en') {
      commit('SET_LANGUAGE', language)
      localStorage.setItem('estimation-app-language', language)
    },
    
    loadLanguage({ commit }: ActionContext<RootState, RootState>) {
      const saved = localStorage.getItem('estimation-app-language') as 'es' | 'en'
      if (saved) {
        commit('SET_LANGUAGE', saved)
      }
    },

    // Projects actions
    async fetchProjects({ commit }: ActionContext<RootState, RootState>) {
      commit('SET_PROJECTS_LOADING', true)
      try {
        // Import apollo client directly
        console.log('Loading Apollo client...')
        const { apolloClient } = await import('@/apolo')
        
        if (!apolloClient) {
          console.error('Apollo client is null or undefined')
          throw new Error('Apollo client not available')
        }
        
        console.log('Apollo client loaded successfully')
        
        // Import queries
        const { GET_ALL_PROJECTS } = await import('@/graphql/queries')
        console.log('Query loaded:', GET_ALL_PROJECTS)
        
        // Make GraphQL request with error handling
        console.log('Executing GraphQL query for projects...')
        try {
          const { data } = await apolloClient.query({
            query: GET_ALL_PROJECTS,
            fetchPolicy: 'network-only'
          })
          
          console.log('GraphQL response received:', data)
          
          if (data?.projects) {
            console.log(`Found ${data.projects.length} projects`)
            commit('SET_PROJECTS', data.projects)
          } else {
            console.warn('No projects found in GraphQL response')
            commit('SET_PROJECTS', [])
          }
        } catch (queryError) {
          console.error('GraphQL query error:', queryError)
          throw queryError
        }
      } catch (error) {
        console.error('Error in fetchProjects action:', error)
        commit('SET_PROJECTS_ERROR', error instanceof Error ? error.message : 'Failed to fetch projects')
        throw error
      } finally {
        commit('SET_PROJECTS_LOADING', false)
      }
    },
    
    async fetchProjectTotals({ commit }: ActionContext<RootState, RootState>) {
      try {
        const apolloModule = await import('@/apolo')
        const { GET_PROJECT_TOTALS } = await import('@/graphql/queries')
        
        console.log('Fetching project totals...')
        const { data } = await apolloModule.apolloClient.query({
          query: GET_PROJECT_TOTALS,
          fetchPolicy: 'network-only'
        })
        
        if (data?.project_totals) {
          commit('SET_PROJECT_TOTALS', data.project_totals)
        }
      } catch (error) {
        commit('SET_PROJECTS_ERROR', error instanceof Error ? error.message : 'Failed to fetch project totals')
        throw error
      }
    },

    // Generic error handling
    handleError({ commit }: ActionContext<RootState, RootState>, error: any) {
      console.error('Store Error:', error)
      const message = error?.message || error?.toString() || 'Unknown error occurred'
      commit('SET_ERROR', message)
      
      // Auto-clear error after 5 seconds
      setTimeout(() => {
        commit('SET_ERROR', null)
      }, 5000)
    }
  },

  modules: {
    // Aquí podríamos añadir módulos específicos si la aplicación crece
  }
})

// Define a function to access the store in components
export function useStore() {
  return store
}

export default store