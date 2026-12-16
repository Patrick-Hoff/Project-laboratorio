import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../services/api";

export function useEditarAtendimento() {

    const queryClient = useQueryClient();

    return useMutation({

        mutationFn: async ({id, atendimento}) => {

            const response = await api.put(
                `/atendimentos/${id}/edit`,
                atendimento,
                {
                    withCredentials: true
                }
            )

            return response.data;
        },

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['atendimentos']
            })
        }
    })
}