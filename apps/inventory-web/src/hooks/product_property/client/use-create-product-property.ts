import { useMutation } from '@apollo/client';
import { CREATE_PRODUCT_PROPERTY } from '@inventory/schemas/product_property';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface CreateProductPropertyInput {
  product_id: string;
  property_id: string;
  value?: string;
}

export interface CreateProductPropertyVariables {
  input: CreateProductPropertyInput;
}

export const useCreateProductProperty: SingleGraphMutation<
  CreateProductPropertyVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(CREATE_PRODUCT_PROPERTY);

  const event = async (variables: CreateProductPropertyVariables) => {
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
