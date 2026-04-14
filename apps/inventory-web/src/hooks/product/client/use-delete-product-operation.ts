import { useMutation } from '@apollo/client';
import { DELETE_PRODUCT_OPERATION } from '@inventory/schemas/product_operation';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface DeleteProductOperationVariables {
  id: string;
}

export const useDeleteProductOperation: SingleGraphMutation<
  DeleteProductOperationVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(DELETE_PRODUCT_OPERATION);

  const event = async (variables: DeleteProductOperationVariables) => {
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
