import api from "../../services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeletarAtendimento() {

    const queryClient = useQueryClient();

    return useMutation({

        mutationFn: async (id_att) => {

            const response = await api.delete(
                `/atendimentos/${id_att}/remove`,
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