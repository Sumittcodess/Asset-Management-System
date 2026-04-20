import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GetCompany, updateCompany } from "../TanAction/company";


////GET COMPANY ------------------>

export const useCompanyQuery = () => {
    return useQuery({
        queryKey: ["GetCompany"],
        queryFn: () => GetCompany,
        staleTime: 1000 * 60,
    })
}



////UPDATE COMPANY ------------------>

export const useUpdateCompanyQuery = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: updateCompany,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["GetCompany"]
            })
        }
    })
}