import { useMutation } from "@apollo/client";
import { CREATE_PROPERTY } from "@inventory/schemas/property";
import { SingleGraphMutation } from "@inventory/types/handlers";

export interface CreatePropertyInput {
  name: string;
  type: string;
}

export interface CreatePropertyVariables {
  input: CreatePropertyInput;
}

export const useCreateProperty: SingleGraphMutation<
  CreatePropertyInput,
  { id: string }
> = () => {
  const [mutateFn, { loading, error }] = useMutation(CREATE_PROPERTY);

  const event = async (input: CreatePropertyInput) => {
    const variables: CreatePropertyVariables = { input };
    const { errors, data } = await mutateFn({ variables });
    if (errors) throw new Error(errors[0].message);
    return data.create_property;
  };

  return { event, loading, error };
};
