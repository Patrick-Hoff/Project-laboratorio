import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../services/api";

export function useCriarAtendimento() {

    const queryClient = useQueryClient();

    return useMutation({

        mutationFn: async (atendimento) => {

            const response = await api.post(
                '/atendimentos/add',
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