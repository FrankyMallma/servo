import { useMutation } from '@apollo/client';
import { CREATE_SUPPLIER } from '@inventory/schemas/supplier';
import { SingleGraphMutation } from '@inventory/types/handlers';

export interface CreateSupplierInput {
  company_name: string;
  contact: string;
}

export interface CreateSupplierVariables {
  input: CreateSupplierInput;
}

export const useCreateSupplier: SingleGraphMutation<
  CreateSupplierInput,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(CREATE_SUPPLIER);

  const event = async (input: CreateSupplierInput) => {
    const variables: CreateSupplierVariables = { input };
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
