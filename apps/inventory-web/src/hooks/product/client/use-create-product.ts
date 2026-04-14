import { useMutation } from '@apollo/client';
import { CREATE_PRODUCT } from '@inventory/schemas/product';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface CreateProductInput {
  sku: string;
  name: string;
  description: string;
  category_id: string;
  supplier_id: string;
}

export interface CreateProductVariables {
  input: CreateProductInput;
}

export const useCreateProduct: SingleGraphMutation<
  CreateProductInput,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(CREATE_PRODUCT);

  const event = async (input: CreateProductInput) => {
    const variables: CreateProductVariables = { input };
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
