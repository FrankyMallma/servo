import { useMutation } from '@apollo/client';
import { UPDATE_SUPPLIER } from '@inventory/schemas/supplier';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface UpdateSupplierInput {
  company_name?: string;
  contact?: string;
}

export interface UpdateSupplierVariables {
  id: string;
  input: UpdateSupplierInput;
}

export const useUpdateSupplier: SingleGraphMutation<
  UpdateSupplierVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(UPDATE_SUPPLIER);

  const event = async (variables: UpdateSupplierVariables) => {
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
