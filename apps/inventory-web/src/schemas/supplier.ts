import { gql } from '@apollo/client';

export const GET_SUPPLIERS_CONNECTION = gql`
  query getSuppliersConnection(
    $filters: SupplierFilters
    $all: Boolean
    $first: Int = 45
    $after: Int
  ) {
    supplier_connection(
      filters: $filters
      all: $all
      first: $first
      after: $after
    ) {
      edges {
        cursor
        node {
          id
          company_name
          contact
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

export const GET_SUPPLIER = gql`
  query getSupplier($id: ID!) {
    supplier(id: $id) {
      id
      company_name
      contact
    }
  }
`;

export const CREATE_SUPPLIER = gql`
  mutation createSupplier($input: NewSupplier!) {
    create_supplier(input: $input) {
      id
      company_name
      contact
    }
  }
`;

export const UPDATE_SUPPLIER = gql`
  mutation updateSupplier($id: ID!, $input: UpdateSupplier!) {
    update_supplier(id: $id, input: $input) {
      id
      company_name
      contact
    }
  }
`;

export const DELETE_SUPPLIER = gql`
  mutation deleteSupplier($id: ID!) {
    delete_supplier(id: $id) {
      id
      company_name
      contact
    }
  }
`;
