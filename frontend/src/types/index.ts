// Tipos principales para la aplicación de estimaciones

export interface Project {
  id: string
  name: string
  client_name?: string
  currency: string
  created_at: string
  updated_at?: string
  estimate_items?: EstimateItem[]
}

export interface EstimateItem {
  id: string
  project_id: string
  description: string
  category?: string
  quantity: number
  unit_cost: number
  tax_rate: number
  margin: number
  contingency: number
  created_at?: string
  updated_at?: string
  project?: Project
}

export interface ProjectTotal {
  project_id: string
  project_name: string
  client_name?: string
  currency: string
  subtotal: number
  tax_total: number
  margin_total: number
  contingency_total: number
  grand_total: number
  items_count: number
}

export interface EstimateItemDetailed extends EstimateItem {
  line_subtotal: number
  line_tax: number
  line_margin: number
  line_contingency: number
  line_total: number
  project_name: string
  project_currency: string
}

// Tipos para formularios
export interface CreateProjectInput {
  name: string
  client_name?: string
  currency: string
}

export interface CreateEstimateItemInput {
  project_id: string
  description: string
  category?: string
  quantity: number
  unit_cost: number
  tax_rate?: number
  margin?: number
  contingency?: number
}

export interface UpdateEstimateItemInput {
  id: string
  description?: string
  category?: string
  quantity?: number
  unit_cost?: number
  tax_rate?: number
  margin?: number
  contingency?: number
}

// Tipos para filtros y búsqueda
export interface ProjectFilters {
  search?: string
  currency?: string
  clientName?: string
}

export interface ItemFilters {
  search?: string
  category?: string
}

// Tipos para la interfaz
export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  formatter?: (value: any) => string
}

export interface SelectOption {
  value: string
  text: string
}

// Constantes
export const CURRENCIES = [
  { value: 'COP', text: 'COP - Pesos Colombianos' },
  { value: 'USD', text: 'USD - Dólares Americanos' },
  { value: 'EUR', text: 'EUR - Euros' }
] as const

export const CATEGORIES = [
  'Desarrollo',
  'Diseño', 
  'Testing',
  'Infraestructura',
  'Gestión',
  'Hardware',
  'Software',
  'Consultoría',
  'Capacitación',
  'Soporte'
] as const

export type Currency = typeof CURRENCIES[number]['value']
export type Category = typeof CATEGORIES[number]

// Estado de la aplicación
export interface AppState {
  loading: boolean
  error: string | null
  currentProject: Project | null
  selectedLanguage: 'es' | 'en'
}

export interface ProjectState {
  projects: Project[]
  currentProject: Project | null
  projectTotals: ProjectTotal[]
  loading: boolean
  error: string | null
  filters: ProjectFilters
}

export interface ItemState {
  items: EstimateItem[]
  loading: boolean
  error: string | null
  filters: ItemFilters
}