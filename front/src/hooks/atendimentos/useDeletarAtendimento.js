import api from "../../services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeletarExame() {

    const queryClient = useQueryClient();

    return useMutation({

        mutationFn: async (id_exame) => {

            const response = await api.delete(
                `/exames/${id_exame}/remove`,
                {
                    withCredentials: true
                }
            )

            return response.data;
        },

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['exames']
            })
        }
    })
}