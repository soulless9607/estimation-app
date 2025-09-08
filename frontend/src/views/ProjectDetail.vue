<template>
  <div class="project-detail">
    <!-- Back button and header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1>{{ project?.name }}</h1>
      <div>
        <b-button variant="outline-secondary" class="me-2" @click="$router.back()">
          <i class="fas fa-arrow-left me-1"></i>
          {{ $t('project.back') }}
        </b-button>
        <b-button variant="primary" :to="'/projects/' + id + '/edit'">
          <i class="fas fa-pencil-alt me-1"></i>
          {{ $t('projects.edit') }}
        </b-button>
      </div>
    </div>

    <b-overlay :show="loading" rounded>
      <template #overlay>
        <div class="text-center">
          <b-spinner variant="primary" label="Loading..."></b-spinner>
          <p class="mt-2">{{ $t('messages.loading') }}</p>
        </div>
      </template>

      <b-row>
        <!-- Project details card -->
        <b-col md="5" lg="4" class="mb-4">
          <b-card :title="$t('project.details')" class="h-100">
            <template #default>
              <div class="project-info">
                <p><strong>{{ $t('projects.client') }}:</strong> {{ project?.client_name || '-' }}</p>
                <p><strong>{{ $t('projects.currency') }}:</strong> {{ project?.currency }}</p>
                <p><strong>{{ $t('projects.items') }}:</strong> {{ items.length }}</p>
              </div>
              
              <div class="project-totals mt-4">
                <h4>{{ $t('project.totals') }}</h4>
                <div v-if="projectTotal" class="totals-table">
                  <div class="totals-row">
                    <span>{{ $t('project.subtotal') }}</span>
                    <span>{{ formatCurrency(projectTotal.subtotal) }}</span>
                  </div>
                  <div class="totals-row">
                    <span>{{ $t('project.taxes') }}</span>
                    <span>{{ formatCurrency(projectTotal.tax_total) }}</span>
                  </div>
                  <div class="totals-row">
                    <span>{{ $t('project.margin') }}</span>
                    <span>{{ formatCurrency(projectTotal.margin_total) }}</span>
                  </div>
                  <div class="totals-row">
                    <span>{{ $t('project.contingency') }}</span>
                    <span>{{ formatCurrency(projectTotal.contingency_total) }}</span>
                  </div>
                  <div class="totals-row totals-grand">
                    <span>{{ $t('project.grandTotal') }}</span>
                    <span>{{ formatCurrency(projectTotal.grand_total) }}</span>
                  </div>
                </div>
                <div v-else class="text-center py-3">
                  <i>{{ $t('messages.noData') }}</i>
                </div>
              </div>
            </template>
          </b-card>
        </b-col>

        <!-- Items table -->
        <b-col md="7" lg="8">
          <b-card :title="$t('project.items')">
            <template #default>
              <div class="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <b-button variant="success" @click="showAddItemModal = true">
                    <i class="fas fa-plus me-1"></i>
                    {{ $t('project.addItem') }}
                  </b-button>
                </div>
                
                <!-- Search and filters -->
                <b-input-group style="max-width: 300px">
                  <b-form-input
                    v-model="searchQuery"
                    :placeholder="$t('items.search')"
                    debounce="300"
                  ></b-form-input>
                  <b-input-group-append>
                    <b-button variant="outline-secondary" @click="searchQuery = ''">
                      <i class="fas fa-times"></i>
                    </b-button>
                  </b-input-group-append>
                </b-input-group>
              </div>
              
              <!-- Category filter buttons -->
              <div class="category-filters mb-3">
                <b-button
                  variant="outline-secondary"
                  size="sm"
                  :pressed="selectedCategory === ''"
                  @click="selectedCategory = ''"
                  class="mr-2 mb-2"
                >
                  {{ $t('items.allCategories') }}
                </b-button>
                <b-button
                  v-for="cat in categories"
                  :key="cat"
                  variant="outline-secondary"
                  size="sm"
                  :pressed="selectedCategory === cat"
                  @click="selectedCategory = cat"
                  class="mr-2 mb-2"
                >
                  {{ $t(`categories.${cat.toLowerCase()}`) }}
                </b-button>
              </div>
              
              <!-- Items table -->
              <b-table
                :items="filteredItems"
                :fields="itemFields"
                striped
                hover
                responsive
                show-empty
                :empty-text="$t('messages.noItems')"
              >
                <!-- Template for each cell that might need inline editing -->
                <template #cell(description)="{ item }">
                  <b-form-input
                    v-if="editingItemId === item.id"
                    v-model="editingItem.description"
                    size="sm"
                    @blur="validateField('description')"
                    :state="validationState.description"
                  ></b-form-input>
                  <div v-else>{{ item.description }}</div>
                </template>

                <template #cell(category)="{ item }">
                  <b-form-select
                    v-if="editingItemId === item.id"
                    v-model="editingItem.category"
                    :options="categoryOptions"
                    size="sm"
                    @blur="validateField('category')"
                    :state="validationState.category"
                  ></b-form-select>
                  <div v-else>{{ $t(`categories.${item.category?.toLowerCase()}`) }}</div>
                </template>

                <template #cell(quantity)="{ item }">
                  <b-form-input
                    v-if="editingItemId === item.id"
                    v-model.number="editingItem.quantity"
                    type="number"
                    min="0"
                    step="1"
                    size="sm"
                    @input="validateField('quantity')"
                    @blur="validateField('quantity')"
                    :state="validationState.quantity"
                  ></b-form-input>
                  <div v-else>{{ item.quantity }}</div>
                </template>

                <template #cell(unit_cost)="{ item }">
                  <b-form-input
                    v-if="editingItemId === item.id"
                    v-model.number="editingItem.unit_cost"
                    type="number"
                    min="0"
                    step="1000"
                    size="sm"
                    @input="validateField('unit_cost')"
                    @blur="validateField('unit_cost')"
                    :state="validationState.unit_cost"
                  ></b-form-input>
                  <div v-else>{{ formatCurrency(item.unit_cost) }}</div>
                </template>

                <template #cell(tax_rate)="{ item }">
                  <b-form-input
                    v-if="editingItemId === item.id"
                    v-model.number="editingItem.tax_rate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    size="sm"
                    @input="validateField('tax_rate')"
                    @blur="validateField('tax_rate')"
                    :state="validationState.tax_rate"
                  ></b-form-input>
                  <div v-else>{{ formatPercent(item.tax_rate) }}</div>
                </template>

                <template #cell(margin)="{ item }">
                  <b-form-input
                    v-if="editingItemId === item.id"
                    v-model.number="editingItem.margin"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    size="sm"
                    @input="validateField('margin')"
                    @blur="validateField('margin')"
                    :state="validationState.margin"
                  ></b-form-input>
                  <div v-else>{{ formatPercent(item.margin) }}</div>
                </template>

                <template #cell(contingency)="{ item }">
                  <b-form-input
                    v-if="editingItemId === item.id"
                    v-model.number="editingItem.contingency"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    size="sm"
                    @input="validateField('contingency')"
                    @blur="validateField('contingency')"
                    :state="validationState.contingency"
                  ></b-form-input>
                  <div v-else>{{ formatPercent(item.contingency) }}</div>
                </template>

                <template #cell(line_total)="{ item }">
                  {{ calculateLineTotal(item) }}
                </template>

                <template #cell(actions)="{ item }">
                  <div class="item-actions">
                    <template v-if="editingItemId === item.id">
                      <b-button 
                        variant="success" 
                        size="sm"
                        @click="saveItem"
                        :disabled="!isFormValid"
                        class="me-1 action-button"
                        title="Save changes"
                      >
                        <i class="fas fa-check action-icon"></i>
                      </b-button>
                      <b-button 
                        variant="secondary" 
                        size="sm"
                        @click="cancelEditing"
                        class="action-button"
                        title="Cancel editing"
                      >
                        <i class="fas fa-times action-icon"></i>
                      </b-button>
                    </template>
                    <template v-else>
                      <b-button 
                        variant="outline-secondary" 
                        size="sm"
                        @click="startEditing(item)"
                        class="me-1 action-button"
                        title="Edit item"
                      >
                        <i class="fas fa-pencil-alt action-icon"></i>
                      </b-button>
                      <b-button 
                        variant="outline-danger" 
                        size="sm"
                        @click="confirmDeleteItem(item)"
                        class="action-button"
                        title="Delete item"
                      >
                        <i class="fas fa-trash-alt action-icon"></i>
                      </b-button>
                    </template>
                  </div>
                </template>
              </b-table>
            </template>
          </b-card>
        </b-col>
      </b-row>
    </b-overlay>

    <!-- Add Item Modal -->
    <b-modal
      v-model="showAddItemModal"
      :title="$t('project.addItem')"
      @ok="addItem"
      @show="resetForm"
      :ok-disabled="!isFormValid"
    >
      <b-form>
        <b-form-group :label="$t('items.description')">
          <b-form-input 
            v-model="newItem.description"
            :state="validationState.description"
            @blur="validateField('description')"
          ></b-form-input>
          <b-form-invalid-feedback v-if="!validationState.description">
            {{ $t('forms.required') }}
          </b-form-invalid-feedback>
        </b-form-group>

        <b-form-group :label="$t('items.category')">
          <b-form-select 
            v-model="newItem.category"
            :options="categoryOptions"
          ></b-form-select>
        </b-form-group>

        <b-form-group :label="$t('items.quantity')">
          <b-form-input 
            v-model.number="newItem.quantity"
            type="number"
            min="0"
            step="1"
            :state="validationState.quantity"
            @blur="validateField('quantity')"
          ></b-form-input>
          <b-form-invalid-feedback v-if="!validationState.quantity">
            {{ $t('forms.positiveNumber') }}
          </b-form-invalid-feedback>
        </b-form-group>

        <b-form-group :label="$t('items.unitCost')">
          <b-form-input 
            v-model.number="newItem.unit_cost"
            type="number"
            min="0"
            step="1000"
            :state="validationState.unit_cost"
            @blur="validateField('unit_cost')"
          ></b-form-input>
          <b-form-invalid-feedback v-if="!validationState.unit_cost">
            {{ $t('forms.positiveNumber') }}
          </b-form-invalid-feedback>
        </b-form-group>

        <b-row>
          <b-col md="4">
            <b-form-group :label="$t('items.taxRate')">
              <b-input-group append="%">
                <b-form-input 
                  v-model.number="newItem.tax_rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  :state="validationState.tax_rate"
                  @blur="validateField('tax_rate')"
                ></b-form-input>
              </b-input-group>
            </b-form-group>
          </b-col>
          <b-col md="4">
            <b-form-group :label="$t('items.marginRate')">
              <b-input-group append="%">
                <b-form-input 
                  v-model.number="newItem.margin"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  :state="validationState.margin"
                  @blur="validateField('margin')"
                ></b-form-input>
              </b-input-group>
            </b-form-group>
          </b-col>
          <b-col md="4">
            <b-form-group :label="$t('items.contingencyRate')">
              <b-input-group append="%">
                <b-form-input 
                  v-model.number="newItem.contingency"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  :state="validationState.contingency"
                  @blur="validateField('contingency')"
                ></b-form-input>
              </b-input-group>
            </b-form-group>
          </b-col>
        </b-row>
      </b-form>
    </b-modal>

    <!-- Delete Item Modal -->
    <b-modal
      v-model="showDeleteItemModal"
      :title="$t('messages.confirm')"
      :ok-title="$t('projects.delete')"
      :cancel-title="$t('project.cancel')"
      ok-variant="danger"
      @ok="deleteItem"
    >
      <p>{{ $t('messages.confirmDelete') }}</p>
      <p class="font-weight-bold">{{ itemToDelete?.description }}</p>
    </b-modal>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watch, reactive } from 'vue'
import { useStore } from '@/store'
import { useI18n } from 'vue-i18n'
import { useQuery, useMutation } from '@vue/apollo-composable'
import { GET_PROJECT_BY_ID, GET_PROJECT_TOTALS } from '@/graphql/queries'
import { CREATE_ESTIMATE_ITEM, UPDATE_ESTIMATE_ITEM, DELETE_ESTIMATE_ITEM } from '@/graphql/mutations'
import { v4 as uuidv4 } from 'uuid'
import type { EstimateItem, ProjectTotal, CreateEstimateItemInput } from '@/types'
import { CATEGORIES } from '@/types'

// Helper function to clean GraphQL objects (remove __typename property)
function cleanGraphQLObject<T>(obj: T): T {
  if (!obj) return obj as T
  
  const cleaned = { ...obj as object } as any
  
  // Remove __typename property if exists
  if ('__typename' in cleaned) {
    delete cleaned.__typename
  }
  
  // Clean nested objects recursively
  Object.keys(cleaned).forEach(key => {
    if (cleaned[key] && typeof cleaned[key] === 'object' && !Array.isArray(cleaned[key])) {
      cleaned[key] = cleanGraphQLObject(cleaned[key])
    } else if (Array.isArray(cleaned[key])) {
      cleaned[key] = cleaned[key].map((item: any) => 
        typeof item === 'object' ? cleanGraphQLObject(item) : item
      )
    }
  })
  
  return cleaned as T
}

export default defineComponent({
  name: 'ProjectDetailPage',
  props: {
    id: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const store = useStore()
    const { t } = useI18n()
    // const route = useRoute() // Uncomment if needed later
    
    // Query project data
    const { result: projectResult, loading: projectLoading } = useQuery(
      GET_PROJECT_BY_ID,
      { id: props.id },
      { fetchPolicy: 'network-only' }
    )
    
    const { result: totalsResult, loading: totalsLoading } = useQuery(
      GET_PROJECT_TOTALS,
      {},
      { fetchPolicy: 'network-only' }
    )
    
    // Watchers to update store when data changes - clean GraphQL objects first
    watch(projectResult, value => {
      if (value?.projects_by_pk) {
        // Clean the GraphQL object to remove __typename before storing in the Vuex store
        const cleanProject = cleanGraphQLObject(value.projects_by_pk)
        store.commit('SET_CURRENT_PROJECT', cleanProject)
      }
    })
    
    watch(totalsResult, value => {
      if (value?.project_totals) {
        // Clean the GraphQL objects to remove __typename before storing
        const cleanTotals = value.project_totals.map((total: any) => cleanGraphQLObject(total))
        store.commit('SET_PROJECT_TOTALS', cleanTotals)
      }
    })
    
    // Access data from store
    const project = computed(() => store.getters.currentProject)
    const items = computed(() => project.value?.estimate_items || [])
    const projectTotal = computed(() => {
      const totals = store.getters.projectTotals
      return totals.find((t: ProjectTotal) => t.project_id === props.id)
    })
    
    // UI state
    const loading = computed(() => projectLoading.value || totalsLoading.value)
    const searchQuery = ref('')
    const selectedCategory = ref('')
    
    // Table fields for items
    const itemFields = computed(() => [
      { key: 'description', label: t('items.description'), sortable: true },
      { key: 'category', label: t('items.category'), sortable: true },
      { key: 'quantity', label: t('items.quantity'), sortable: true },
      { key: 'unit_cost', label: t('items.unitCost'), sortable: true },
      { key: 'tax_rate', label: t('items.taxRate') },
      { key: 'margin', label: t('items.marginRate') },
      { key: 'contingency', label: t('items.contingencyRate') },
      { key: 'line_total', label: t('items.lineTotal') },
      { key: 'actions', label: t('items.actions') }
    ])
    
    // Filter items by search and category
    const filteredItems = computed(() => {
      let filtered = items.value
      
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter((item: EstimateItem) => 
          item.description.toLowerCase().includes(query) ||
          (item.category?.toLowerCase().includes(query) || false)
        )
      }
      
      if (selectedCategory.value) {
        filtered = filtered.filter((item: EstimateItem) => 
          item.category === selectedCategory.value
        )
      }
      
      return filtered
    })
    
    // Categories for dropdown
    const categories = computed(() => CATEGORIES)
    
    const categoryOptions = computed(() => {
      return categories.value.map(cat => ({
        value: cat,
        text: t(`categories.${cat.toLowerCase()}`)
      }))
    })
    
    // Calculate line total for an item
    const calculateLineTotal = (item: EstimateItem) => {
      // Make sure we use numbers for all calculations
      const quantity = Number(item.quantity);
      const unitCost = Number(item.unit_cost);
      const taxRate = Number(item.tax_rate);
      const marginRate = Number(item.margin);
      const contingencyRate = Number(item.contingency);
      
      // Calculate components
      const subtotal = quantity * unitCost;
      const tax = subtotal * (taxRate / 100);
      const margin = subtotal * (marginRate / 100);
      const contingency = subtotal * (contingencyRate / 100);
      const total = subtotal + tax + margin + contingency;
      
      return formatCurrency(total);
    }
    
    // Calculate raw line total (number) for internal use
    const calculateRawLineTotal = (item: EstimateItem): number => {
      const quantity = Number(item.quantity);
      const unitCost = Number(item.unit_cost);
      const taxRate = Number(item.tax_rate);
      const marginRate = Number(item.margin);
      const contingencyRate = Number(item.contingency);
      
      const subtotal = quantity * unitCost;
      const tax = subtotal * (taxRate / 100);
      const margin = subtotal * (marginRate / 100);
      const contingency = subtotal * (contingencyRate / 100);
      
      return subtotal + tax + margin + contingency;
    }
    
    // Format currency based on project currency
    const formatCurrency = (value: number) => {
      if (!project.value) return value.toString()
      
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: project.value.currency
      }).format(value)
    }
    
    // Format percentage
    const formatPercent = (value: number) => {
      return `${value}%`
    }
    
    // -------- Add New Item --------
    const showAddItemModal = ref(false)
    const newItem = reactive<CreateEstimateItemInput>({
      project_id: props.id,
      description: '',
      category: CATEGORIES[0],
      quantity: 1,
      unit_cost: 0,
      tax_rate: 19, // IVA por defecto en Colombia
      margin: 10,
      contingency: 5
    })
    
    // Form validation
    const validationState = reactive({
      description: null as boolean | null,
      quantity: null as boolean | null,
      unit_cost: null as boolean | null,
      tax_rate: null as boolean | null,
      margin: null as boolean | null,
      contingency: null as boolean | null,
      category: null as boolean | null
    })
    
    const isFormValid = computed(() => {
      // Determine which item we're validating (new or editing)
      const item = editingItemId.value ? editingItem : newItem;
      
      return validationState.description !== false && 
             validationState.quantity !== false &&
             validationState.unit_cost !== false &&
             validationState.tax_rate !== false &&
             validationState.margin !== false &&
             validationState.contingency !== false &&
             validationState.category !== false &&
             item.description.trim() !== ''
    })
    
    const validateField = (field: string) => {
      // Check if we're validating a field for the new item or the editing item
      const isEditing = editingItemId.value !== null;
      const item = isEditing ? editingItem : newItem;
      
      if (field === 'description') {
        validationState.description = item.description.trim() !== ''
      } else if (field === 'quantity') {
        validationState.quantity = !isNaN(Number(item.quantity)) && Number(item.quantity) >= 0
      } else if (field === 'unit_cost') {
        validationState.unit_cost = !isNaN(Number(item.unit_cost)) && Number(item.unit_cost) >= 0
      } else if (field === 'tax_rate') {
        validationState.tax_rate = !isNaN(Number(item.tax_rate)) && Number(item.tax_rate) >= 0 && Number(item.tax_rate) <= 100
      } else if (field === 'margin') {
        validationState.margin = !isNaN(Number(item.margin)) && Number(item.margin) >= 0 && Number(item.margin) <= 100
      } else if (field === 'contingency') {
        validationState.contingency = !isNaN(Number(item.contingency)) && Number(item.contingency) >= 0 && Number(item.contingency) <= 100
      } else if (field === 'category') {
        // Validate that category is one of the allowed categories
        validationState.category = CATEGORIES.includes(item.category as any)
      }
    }
    
    const resetForm = () => {
      newItem.description = ''
      newItem.category = CATEGORIES[0]
      newItem.quantity = 1
      newItem.unit_cost = 0
      newItem.tax_rate = 19
      newItem.margin = 10
      newItem.contingency = 5
      
      // Reset all validation states
      Object.keys(validationState).forEach(key => {
        validationState[key as keyof typeof validationState] = null
      })
    }
    
    // GraphQL mutation
    const { mutate: createItemMutation } = useMutation(CREATE_ESTIMATE_ITEM)
    
    const addItem = async () => {
      try {
        // Validate all fields first
        validateField('description')
        validateField('quantity')
        validateField('unit_cost')
        validateField('tax_rate')
        validateField('margin')
        validateField('contingency')
        
        if (!isFormValid.value) return
        
        // Create new item with a UUID
        const newItemId = uuidv4();
        const newItemObj = {
          id: newItemId,
          project_id: props.id,
          description: newItem.description,
          category: newItem.category,
          quantity: Number(newItem.quantity),
          unit_cost: Number(newItem.unit_cost),
          tax_rate: Number(newItem.tax_rate),
          margin: Number(newItem.margin),
          contingency: Number(newItem.contingency)
        };
        
        // Send mutation to GraphQL server
        await createItemMutation({
          item: newItemObj
        });
        
        // Update local state immediately for instant UI update
        if (project.value && Array.isArray(project.value.estimate_items)) {
          // Add new item to the current project's items
          store.commit('SET_CURRENT_PROJECT', {
            ...project.value,
            estimate_items: [...project.value.estimate_items, newItemObj]
          });
        }
        
        // Reset form and hide modal
        resetForm();
        showAddItemModal.value = false;
        refetchData().catch(refetchError => {
          console.error('Error refetching data after adding item:', refetchError);
        });
      } catch (error) {
        store.dispatch('handleError', error)
      }
    }
    
    // -------- Edit Item --------
    const editingItemId = ref<string | null>(null)
    const editingItem = reactive<EstimateItem>({
      id: '',
      project_id: props.id,
      description: '',
      category: '',
      quantity: 0,
      unit_cost: 0,
      tax_rate: 0,
      margin: 0,
      contingency: 0
    })
    
    const startEditing = (item: EstimateItem) => {
      editingItemId.value = item.id
      
      // Make a deep copy of the item to avoid reference issues
      editingItem.id = item.id;
      editingItem.project_id = item.project_id;
      editingItem.description = item.description;
      editingItem.category = item.category || '';
      editingItem.quantity = Number(item.quantity);
      editingItem.unit_cost = Number(item.unit_cost);
      editingItem.tax_rate = Number(item.tax_rate);
      editingItem.margin = Number(item.margin);
      editingItem.contingency = Number(item.contingency);
      
      // Reset validation states when starting edit
      Object.keys(validationState).forEach(key => {
        validationState[key as keyof typeof validationState] = null;
      });
      
      // Force validate all fields once loaded
      validateField('description');
      validateField('category');
      validateField('quantity');
      validateField('unit_cost');
      validateField('tax_rate');
      validateField('margin');
      validateField('contingency');
      
      console.log('Started editing item:', editingItem);
    }
    
    const cancelEditing = () => {
      editingItemId.value = null
    }
    
    // GraphQL mutation for update
    const { mutate: updateItemMutation } = useMutation(UPDATE_ESTIMATE_ITEM)
    
    const saveItem = async () => {
      try {
        // Convert all numeric values to ensure they are proper numbers
        const quantity = Number(editingItem.quantity);
        const unit_cost = Number(editingItem.unit_cost);
        const tax_rate = Number(editingItem.tax_rate);
        const margin = Number(editingItem.margin);
        const contingency = Number(editingItem.contingency);
        
        // Force validation for all fields
        validateField('description');
        validateField('quantity');
        validateField('unit_cost');
        validateField('tax_rate');
        validateField('margin');
        validateField('contingency');
        validateField('category');
        
        if (!isFormValid.value) {
          console.log('Form validation failed', validationState);
          return;
        }
        
        // Create a clean item object with correctly typed values
        const updatedItem = {
          description: editingItem.description,
          category: editingItem.category,
          quantity: quantity,
          unit_cost: unit_cost,
          tax_rate: tax_rate,
          margin: margin,
          contingency: contingency
        };
        
        console.log('Saving item:', updatedItem);
        
        // Send mutation to Hasura with properly formatted data
        const result = await updateItemMutation({
          id: editingItem.id,
          changes: updatedItem
        });
        
        console.log('Mutation result:', result);
        
        // Update the item in the local store immediately for better UX
        if (project.value && Array.isArray(project.value.estimate_items)) {
          const updatedItems = project.value.estimate_items.map((item: EstimateItem) => {
            if (item.id === editingItem.id) {
              // Create a new item object with all original properties plus updates
              return { 
                ...item, 
                ...updatedItem
              };
            }
            return item;
          });
          
          // Update the current project with the modified items array
          store.commit('SET_CURRENT_PROJECT', {
            ...project.value,
            estimate_items: updatedItems
          });
        }
        
        // Reset editing state
        editingItemId.value = null;
        
        // Refresh data from server to ensure consistency
        await refetchData();
      } catch (error) {
        console.error('Error updating item:', error);
        store.dispatch('handleError', error);
      }
    }
    
    // -------- Delete Item --------
    const showDeleteItemModal = ref(false)
    const itemToDelete = ref<EstimateItem | null>(null)
    
    const confirmDeleteItem = (item: EstimateItem) => {
      itemToDelete.value = item
      showDeleteItemModal.value = true
    }
    
    // GraphQL mutation for delete
    const { mutate: deleteItemMutation } = useMutation(DELETE_ESTIMATE_ITEM)
    
    const deleteItem = async () => {
      if (!itemToDelete.value) return
      
      try {
        await deleteItemMutation({
          id: itemToDelete.value.id
        })
        
        await refetchData()
        
        showDeleteItemModal.value = false
        itemToDelete.value = null
      } catch (error) {
        store.dispatch('handleError', error)
      }
    }
    
    // -------- Refetch Data --------
    const refetchData = async () => {
      try {
        console.log('Refetching data from server...');
        
        // Use the Apollo Client refetch methods to get fresh data
        const { refetch: refetchProject } = useQuery(
          GET_PROJECT_BY_ID,
          { id: props.id },
          { fetchPolicy: 'network-only', enabled: false }
        );
        
        const { refetch: refetchTotals } = useQuery(
          GET_PROJECT_TOTALS,
          {},
          { fetchPolicy: 'network-only', enabled: false }
        );
        
        // Execute both refetches in parallel
        await Promise.all([
          refetchProject(),
          refetchTotals()
        ]);
        
        console.log('Data successfully refetched');
      } catch (error) {
        console.error('Error refetching data:', error);
      }
    }
    
    return {
      project,
      items,
      projectTotal,
      loading,
      itemFields,
      filteredItems,
      searchQuery,
      selectedCategory,
      categories,
      categoryOptions,
      calculateLineTotal,
      calculateRawLineTotal,
      formatCurrency,
      formatPercent,
      
      // Add item
      showAddItemModal,
      newItem,
      validationState,
      isFormValid,
      validateField,
      resetForm,
      addItem,
      
      // Edit item
      editingItemId,
      editingItem,
      startEditing,
      cancelEditing,
      saveItem,
      
      // Delete item
      showDeleteItemModal,
      itemToDelete,
      confirmDeleteItem,
      deleteItem
    }
  }
})
</script>

<style lang="scss" scoped>
.project-detail {
  .totals-table {
    border-top: 1px solid #dee2e6;
    padding-top: 1rem;
    
    .totals-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      
      &.totals-grand {
        margin-top: 0.5rem;
        padding-top: 0.5rem;
        border-top: 1px solid #dee2e6;
        font-weight: bold;
      }
    }
  }
  
  .category-filters {
    .btn-outline-secondary:not(.active) {
      background-color: white;
    }
  }
  
  .item-actions {
    white-space: nowrap;
    display: flex;
    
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
}
</style>
