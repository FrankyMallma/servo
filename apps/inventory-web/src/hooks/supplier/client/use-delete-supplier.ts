import { useMutation } from '@apollo/client';
import { DELETE_SUPPLIER } from '@inventory/schemas/supplier';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface DeleteSupplierVariables {
  id: string;
}

export const useDeleteSupplier: SingleGraphMutation<
  DeleteSupplierVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(DELETE_SUPPLIER);

  const event = async (variables: DeleteSupplierVariables) => {
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
