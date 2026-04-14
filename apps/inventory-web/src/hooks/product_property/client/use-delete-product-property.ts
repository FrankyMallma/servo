import { useMutation } from '@apollo/client';
import { DELETE_PRODUCT_PROPERTY } from '@inventory/schemas/product_property';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface DeleteProductPropertyVariables {
  id: string;
}

export const useDeleteProductProperty: SingleGraphMutation<
  DeleteProductPropertyVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(DELETE_PRODUCT_PROPERTY);

  const event = async ({ id }: DeleteProductPropertyVariables) => {
    const variables: DeleteProductPropertyVariables = { id };
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
