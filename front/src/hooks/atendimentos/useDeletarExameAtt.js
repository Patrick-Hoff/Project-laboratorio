import api from "../../services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeletarExameAtt() {

    const queryClient = useQueryClient();

    return useMutation({

        mutationFn: async ({id_primary, id}) => {

            const response = await api.delete(
                `/exames_atendimento/${id_primary}/atendimento/${id}`,
                {
                    withCredentials: true
                }
            )

            return response.data;
        },

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['exames_atendimento']
            })
        }
    })
}