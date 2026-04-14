import { gql } from "@apollo/client";

export const GET_PROPERTIES = gql`
  query getProperties($filters: PropertyFilters) {
    properties(filters: $filters) {
      id
      name
      type
      created_at
      updated_at
    }
  }
`;

export const CREATE_PROPERTY = gql`
  mutation createProperty($input: NewProperty!) {
    create_property(input: $input) {
      id
    }
  }
`;
