import { createI18n } from 'vue-i18n'

// Mensajes en español
const es = {
  nav: {
    projects: 'Proyectos',
    newProject: 'Nuevo Proyecto',
    language: 'Idioma'
  },
  notFound: {
    title: 'Página no encontrada',
    message: 'La página que estás buscando no existe.',
    goHome: 'Ir a Proyectos'
  },
  projects: {
    title: 'Lista de Proyectos',
    name: 'Nombre',
    client: 'Cliente',
    currency: 'Moneda',
    total: 'Total',
    items: 'Elementos',
    actions: 'Acciones',
    edit: 'Editar',
    delete: 'Eliminar',
    view: 'Ver',
    create: 'Crear Proyecto',
    noProjects: 'No hay proyectos creados',
    search: 'Buscar proyectos...',
    refresh: 'Actualizar',
    createSuccess: 'Proyecto {name} creado exitosamente',
    updateSuccess: 'Proyecto {name} actualizado exitosamente',
    deleteSuccess: 'Proyecto {name} eliminado exitosamente'
  },
  project: {
    details: 'Detalles del Proyecto',
    items: 'Elementos de Estimación',
    totals: 'Totales',
    addItem: 'Agregar Elemento',
    save: 'Guardar',
    cancel: 'Cancelar',
    back: 'Volver',
    subtotal: 'Subtotal',
    taxes: 'Impuestos',
    margin: 'Margen',
    contingency: 'Contingencia',
    grandTotal: 'Total General'
  },
  items: {
    description: 'Descripción',
    category: 'Categoría',
    quantity: 'Cantidad',
    unitCost: 'Costo Unitario',
    lineTotal: 'Total Línea',
    taxRate: 'Tasa Impuesto',
    marginRate: 'Tasa Margen',
    contingencyRate: 'Tasa Contingencia',
    actions: 'Acciones',
    search: 'Buscar elementos...',
    allCategories: 'Todas las categorías'
  },
  categories: {
    development: 'Desarrollo',
    design: 'Diseño',
    testing: 'Testing',
    infrastructure: 'Infraestructura',
    management: 'Gestión',
    hardware: 'Hardware',
    software: 'Software',
    consulting: 'Consultoría',
    training: 'Capacitación',
    support: 'Soporte'
  },
  forms: {
    required: 'Este campo es requerido',
    invalidNumber: 'Debe ser un número válido',
    positiveNumber: 'Debe ser un número positivo',
    projectName: 'Nombre del Proyecto',
    clientName: 'Nombre del Cliente',
    selectCurrency: 'Seleccionar Moneda'
  },
  messages: {
    saved: 'Guardado exitosamente',
    deleted: 'Eliminado exitosamente',
    error: 'Ocurrió un error',
    loading: 'Cargando...',
    confirm: 'Confirmar',
    confirmDelete: '¿Estás seguro de eliminar este elemento?',
    noData: 'No hay datos disponibles',
    noItems: 'No hay elementos para mostrar',
    success: 'Éxito',
    errorOccurred: 'Ha ocurrido un error. Por favor intente nuevamente.'
  },
  currencies: {
    COP: 'Pesos Colombianos',
    USD: 'Dólares Americanos',
    EUR: 'Euros'
  }
}

// Mensajes en inglés
const en = {
  nav: {
    projects: 'Projects',
    newProject: 'New Project',
    language: 'Language'
  },
  notFound: {
    title: 'Page not found',
    message: 'The page you are looking for does not exist.',
    goHome: 'Go to Projects'
  },
  projects: {
    title: 'Projects List',
    name: 'Name',
    client: 'Client',
    currency: 'Currency',
    total: 'Total',
    items: 'Items',
    actions: 'Actions',
    edit: 'Edit',
    delete: 'Delete',
    search: 'Search projects...',
    refresh: 'Refresh',
    view: 'View',
    create: 'Create Project',
    noProjects: 'No projects created',
    createSuccess: 'Project {name} created successfully',
    updateSuccess: 'Project {name} updated successfully',
    deleteSuccess: 'Project {name} deleted successfully'
  },
  project: {
    details: 'Project Details',
    items: 'Estimation Items',
    totals: 'Totals',
    addItem: 'Add Item',
    save: 'Save',
    cancel: 'Cancel',
    back: 'Back',
    subtotal: 'Subtotal',
    taxes: 'Taxes',
    margin: 'Margin',
    contingency: 'Contingency',
    grandTotal: 'Grand Total'
  },
  items: {
    description: 'Description',
    category: 'Category',
    quantity: 'Quantity',
    unitCost: 'Unit Cost',
    lineTotal: 'Line Total',
    taxRate: 'Tax Rate',
    marginRate: 'Margin Rate',
    contingencyRate: 'Contingency Rate',
    actions: 'Actions',
    search: 'Search items...',
    allCategories: 'All categories'
  },
  categories: {
    development: 'Development',
    design: 'Design',
    testing: 'Testing',
    infrastructure: 'Infrastructure',
    management: 'Management',
    hardware: 'Hardware',
    software: 'Software',
    consulting: 'Consulting',
    training: 'Training',
    support: 'Support'
  },
  forms: {
    required: 'This field is required',
    invalidNumber: 'Must be a valid number',
    positiveNumber: 'Must be a positive number',
    projectName: 'Project Name',
    clientName: 'Client Name',
    selectCurrency: 'Select Currency'
  },
  messages: {
    saved: 'Saved successfully',
    deleted: 'Deleted successfully',
    error: 'An error occurred',
    loading: 'Loading...',
    confirm: 'Confirm',
    confirmDelete: 'Are you sure you want to delete this item?',
    noData: 'No data available',
    noItems: 'No items to display',
    success: 'Success',
    errorOccurred: 'An error occurred. Please try again.'
  },
  currencies: {
    COP: 'Colombian Pesos',
    USD: 'US Dollars',
    EUR: 'Euros'
  }
}

const i18n = createI18n({
  legacy: false,
  locale: 'es', // idioma por defecto
  fallbackLocale: 'en',
  messages: {
    es,
    en
  }
})

export default i18n