import gql from 'graphql-tag'

// Queries para proyectos
export const GET_ALL_PROJECTS = gql`
  query GetAllProjects {
    projects {
      id
      name
      client_name
      currency
      created_at
      updated_at
    }
  }
`

export const GET_PROJECT_BY_ID = gql`
  query GetProjectById($id: uuid!) {
    projects_by_pk(id: $id) {
      id
      name
      client_name
      currency
      created_at
      updated_at
      estimate_items {
        id
        description
        category
        quantity
        unit_cost
        tax_rate
        margin
        contingency
        created_at
        updated_at
      }
    }
  }
`

export const GET_PROJECT_TOTALS = gql`
  query GetProjectTotals {
    project_totals {
      project_id
      project_name
      client_name
      currency
      subtotal
      tax_total
      margin_total
      contingency_total
      grand_total
      items_count
    }
  }
`

// Queries para elementos de estimación
export const GET_PROJECT_ITEMS = gql`
  query GetProjectItems($projectId: uuid!) {
    estimate_items(where: {project_id: {_eq: $projectId}}) {
      id
      project_id
      description
      category
      quantity
      unit_cost
      tax_rate
      margin
      contingency
      created_at
      updated_at
    }
  }
`
