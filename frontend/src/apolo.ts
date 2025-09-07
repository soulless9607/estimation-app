import { ApolloClient, InMemoryCache, createHttpLink, split, ApolloLink } from '@apollo/client/core'
import { getMainDefinition } from '@apollo/client/utilities'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { createClient } from 'graphql-ws'
import { setContext } from '@apollo/client/link/context'

// HTTP connection to the API
const httpLink = createHttpLink({
  uri: import.meta.env.VITE_HASURA_ENDPOINT || 'http://localhost:8080/v1/graphql',
})

// Create a WebSocket link (for subscriptions)
const wsLink = new GraphQLWsLink(createClient({
  url: import.meta.env.VITE_HASURA_WS_ENDPOINT || 'ws://localhost:8080/v1/graphql',
  connectionParams: {
    headers: {
      'x-hasura-admin-secret': import.meta.env.VITE_HASURA_ADMIN_SECRET || 'adminsecret',
    },
  },
}))

// Auth link to add admin secret to headers
const authLink = setContext((_, { headers }) => {
  return {
    headers: {
      ...headers,
      'x-hasura-admin-secret': import.meta.env.VITE_HASURA_ADMIN_SECRET || 'adminsecret',
    }
  }
})

// Split link: send subscriptions to ws link, queries/mutations to http link
const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query)
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    )
  },
  wsLink,
  authLink.concat(httpLink),
)

// Cache implementation
const cache = new InMemoryCache({
  typePolicies: {
    projects: {
      fields: {
        estimate_items: {
          merge(existing, incoming) {
            // Use existing array or empty array as default
            return incoming
          }
        }
      }
    },
    project_totals: {
      keyFields: ['project_id']
    }
  }
})

// Create a link to strip __typename fields which can cause issues with Vue components
const cleanTypenameLink = new ApolloLink((operation, forward) => {
  if (operation.variables) {
    const omitTypename = (key: string, value: any) => (key === '__typename' ? undefined : value)
    operation.variables = JSON.parse(JSON.stringify(operation.variables), omitTypename)
  }
  
  return forward(operation)
})

// Create the apollo client with enhanced configuration
export const apolloClient = new ApolloClient({
  link: cleanTypenameLink.concat(splitLink),
  cache,
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'ignore',
      fetchPolicy: 'cache-and-network',
    },
    query: {
      errorPolicy: 'all',
      fetchPolicy: 'network-only',
    },
  },
})

export default apolloClient