import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProject, deleteProject, GetAllProject, updateProject } from "../TanAction/project";


////GET ALL PROJECTS -------------------->

export const useProjectQuery = (page: number = 1, limit: number = 10) => {
    return useQuery({
        queryKey: ["GetAllProject", page, limit],
        queryFn: () => GetAllProject(page, limit),
        staleTime: 1000 * 60,
    });
};



////CREATE PROJECT ----------------->

export const useCreateProjectQuery = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createProject,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["GetAllProject"]
            });
        },
    });
};



////UPDATE PROJECT ------------------>

export const useUpdateProjectQuery = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateProject,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["GetAllProject"]
            });
        }
    });
};




////DELETE PROJECT ----------------->

export const useDeleteProjectQuery = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteProject,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["GetAllProject"]
            })
        }
    })
}