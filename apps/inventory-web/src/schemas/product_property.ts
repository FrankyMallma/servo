import { gql } from "@apollo/client";

export const GET_PRODUCT_PROPERTIES = gql`
  query getProductProperties($product_id: ID!) {
    product_properties(product_id: $product_id) {
      id
      product_id
      property_id
      property {
        id
        name
        type
        created_at
        updated_at
      }
      value
    }
  }
`;

export const CREATE_PRODUCT_PROPERTY = gql`
  mutation createProductProperty($input: NewProductProperty!) {
    create_product_property(input: $input) {
      id
    }
  }
`;

export const UPDATE_PRODUCT_PROPERTY = gql`
  mutation updateProductProperty($id: ID!, $input: UpdateProductProperty!) {
    update_product_property(id: $id, input: $input) {
      id
    }
  }
`;

export const DELETE_PRODUCT_PROPERTY = gql`
  mutation deleteProductProperty($id: ID!) {
    delete_product_property(id: $id) {
      id
    }
  }
`;
