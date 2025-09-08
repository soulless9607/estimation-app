import gql from 'graphql-tag'

// Mutations para proyectos
export const CREATE_PROJECT = gql`
  mutation CreateProject($project: projects_insert_input!) {
    insert_projects_one(object: $project) {
      id
      name
      client_name
      currency
      created_at
    }
  }
`

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($id: uuid!, $changes: projects_set_input!) {
    update_projects_by_pk(pk_columns: {id: $id}, _set: $changes) {
      id
      name
      client_name
      currency
      updated_at
    }
  }
`

export const DELETE_PROJECT = gql`
  mutation DeleteProject($id: uuid!) {
    delete_projects_by_pk(id: $id) {
      id
    }
  }
`

// Mutations para elementos de estimación
export const CREATE_ESTIMATE_ITEM = gql`
  mutation CreateEstimateItem($item: estimate_items_insert_input!) {
    insert_estimate_items_one(object: $item) {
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
    }
  }
`

export const UPDATE_ESTIMATE_ITEM = gql`
  mutation UpdateEstimateItem($id: uuid!, $changes: estimate_items_set_input!) {
    update_estimate_items_by_pk(pk_columns: {id: $id}, _set: $changes) {
      id
      description
      category
      quantity
      unit_cost
      tax_rate
      margin
      contingency
      updated_at
    }
  }
`

export const DELETE_ESTIMATE_ITEM = gql`
  mutation DeleteEstimateItem($id: uuid!) {
    delete_estimate_items_by_pk(id: $id) {
      id
    }
  }
`
