import { gql } from "@apollo/client";

export const GET_PRODUCTS_CONNECTION = gql`
  query getProductsConnection(
    $filters: ProductFilters
    $all: Boolean
    $first: Int = 45
    $after: Int
  ) {
    products_connection(
      filters: $filters
      all: $all
      first: $first
      after: $after
    ) {
      edges {
        cursor
        node {
          id
          sku
          name
          description
          category {
            id
            name
          }
          almacen1_stock
          almacen2_stock
          supplier {
            id
            company_name
            contact
          }
          supplier_price
          last_supplier_price
          wholesale_price
          last_wholesale_price
          retail_price
          last_retail_price
          created_at
          updated_at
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

export const GET_PRODUCT = gql`
  query getProduct($id: ID!) {
    product(product_id: $id) {
      id
      sku
      name
      description
      category {
        id
        name
      }
      almacen1_stock
      almacen2_stock
      supplier {
        id
        company_name
        contact
      }
      supplier_price
      last_supplier_price
      wholesale_price
      last_wholesale_price
      retail_price
      last_retail_price
      created_at
      updated_at
    }
  }
`;

export const CREATE_PRODUCT = gql`
  mutation createProduct($input: NewProduct!) {
    create_product(input: $input) {
      id
    }
  }
`;

export const UPDATE_PRODUCT = gql`
  mutation updateProduct($id: ID!, $input: UpdateProduct!) {
    update_product(id: $id, input: $input) {
      id
    }
  }
`;

export const DELETE_PRODUCT = gql`
  mutation deleteProduct($id: ID!) {
    delete_product(id: $id) {
      id
    }
  }
`;
