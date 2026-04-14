import { useMutation } from '@apollo/client';
import { DELETE_PRODUCT } from '@inventory/schemas/product';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface DeleteProductVariables {
  id: string;
}

export const useDeleteProduct: SingleGraphMutation<
  DeleteProductVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(DELETE_PRODUCT);

  const event = async (variables: DeleteProductVariables) => {
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
