import { useQuery } from "@tanstack/react-query";
import api from "../../services/api";

export function useAtendimentos({
    searchId,
    searchNome,
    page,
    limit
}) {
    return useQuery({

        queryKey: ['atendimentos', searchId, searchNome, page, limit],

        queryFn: async () => {
            const response = await api.get('/atendimentos', {
                params: {
                    searchId,
                    searchNome,
                    page,
                    limit
                }
            });

            return response.data;
        }
    });
}