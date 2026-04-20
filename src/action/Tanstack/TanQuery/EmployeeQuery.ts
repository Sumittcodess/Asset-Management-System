import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GetAllEmployee } from "../TanAction/employee";

////GET ALL EMPLOYEE -------------------->

export const useEmployeeQuery = (page: number = 1, limit: number = 10) => {
    return useQuery({
        queryKey: ["GetAllEmployee", page, limit],
        queryFn: () => GetAllEmployee(page, limit),
        staleTime: 1000 * 60,
    });
};

