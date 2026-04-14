import { useMutation } from '@apollo/client';
import { UPDATE_PRODUCT_PROPERTY } from '@inventory/schemas/product_property';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface UpdateProductPropertyInput {
  product_id?: string;
  property_id?: string;
  value?: string;
}

export interface UpdateProductPropertyVariables {
  id: string;
  input: UpdateProductPropertyInput;
}

export const useUpdateProductProperty: SingleGraphMutation<
  UpdateProductPropertyVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(UPDATE_PRODUCT_PROPERTY);

  const event = async ({ id, input }: UpdateProductPropertyVariables) => {
    const variables: UpdateProductPropertyVariables = { id, input };
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
