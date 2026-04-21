import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createEmployee, GetAllEmployee, updateEmployee } from "../TanAction/employee";

////GET ALL EMPLOYEE -------------------->

export const useEmployeeQuery = (page: number = 1, limit: number = 10) => {
    return useQuery({
        queryKey: ["GetAllEmployee", page, limit],
        queryFn: () => GetAllEmployee(page, limit),
        staleTime: 1000 * 60,
    });
};



////CREATE EMPLOYEE ----------------->

export const useCreateEmployeeQuery = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createEmployee,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["GetAllEmployee"] });
        },
    });
};



////UPDATE EMPLOYEE ------------------>

export const useUpdateEmployeeQuery = () => { 
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateEmployee,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["GetAllEmployee"]
            });
        }
    });
};
