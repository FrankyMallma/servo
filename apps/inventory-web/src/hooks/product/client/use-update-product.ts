import { useMutation } from "@apollo/client";
import { UPDATE_PRODUCT } from "@inventory/schemas/product";
import { SingleGraphMutation } from "@inventory/types/handlers";

export interface UpdateProductInput {
  sku?: string;
  name?: string;
  description?: string;
  category_id?: string;
  supplier_id?: string;
}

export interface UpdateProductVariables {
  id: string;
  input: UpdateProductInput;
}

export const useUpdateProduct: SingleGraphMutation<
  UpdateProductVariables,
  void
> = () => {
  const [mutateFn, { loading, error }] = useMutation(UPDATE_PRODUCT);

  const event = async ({ id, input }: UpdateProductVariables) => {
    const variables: UpdateProductVariables = { id, input };
    const { errors } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
  };

  return { event, loading, error };
};
