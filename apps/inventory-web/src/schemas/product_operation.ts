import { gql } from "@apollo/client";

export const GET_PRODUCT_OPERATIONS_CONNECTION = gql`
  query getProductOperationsConnection(
    $filters: ProductOperationFilters
    $all: Boolean
    $first: Int = 45
    $after: Int
  ) {
    product_operations_connection(
      filters: $filters
      all: $all
      first: $first
      after: $after
    ) {
      edges {
        cursor
        node {
          id
          operation_date
          product_sku
          product_id
          quantity
          unit_price
          description
          supplier
          from
          from_location {
            id
            name
            parent_id
            parent {
              id
              name
              parent_id
            }
          }
          to
          to_location {
            id
            name
            parent_id
            parent {
              id
              name
              parent_id
            }
          }
          modified_user
          observations
        }
      }
      pageInfo {
        startCursor
        endCursor
        hasNextPage
      }
      totalCount
    }
  }
`;

export const GET_PRODUCT_OPERATIONS = gql`
  query getProductOperations($filters: ProductOperationFilters) {
    products_operations(filters: $filters) {
      id
      operation_date
      product_id
      quantity
      unit_price
      description
      supplier
      from
      from_location {
        id
        name
        parent_id
        parent {
          id
          name
          parent_id
        }
      }
      to
      to_location {
        id
        name
        parent_id
        parent {
          id
          name
          parent_id
        }
      }
      modified_user
      observations
    }
  }
`;

export const DELETE_PRODUCT_OPERATION = gql`
  mutation deleteProductOperation($id: ID!) {
    delete_product_operation(id: $id) {
      id
      operation_date
      product_id
      quantity
      unit_price
      description
      supplier
      from
      from_location {
        id
        name
        parent_id
        parent {
          id
          name
          parent_id
        }
      }
      to
      to_location {
        id
        name
        parent_id
        parent {
          id
          name
          parent_id
        }
      }
      modified_user
      observations
    }
  }
`;
