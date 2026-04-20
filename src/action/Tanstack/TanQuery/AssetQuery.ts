import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createAsset, deleteAsset, GetAllAssets, updateAsset } from "../TanAction/asset";


////GET ALL ASSETS -------------------->

export const useAssetQuery = (page: number = 1, limit: number = 10) => {
    return useQuery({
        queryKey: ["GetAllAsset", page, limit],
        queryFn: () => GetAllAssets(page, limit),
        staleTime: 1000 * 60,
    });
};



////CREATE ASSETS ----------------->

export const useCreateAssetQuery = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createAsset,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["GetAllAsset"] });
        },
    });
};



////UPDATE ASSET------------------>

export const useUpdateAssetQuery = () => { 
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateAsset,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["GetAllAsset"]
            });
        }
    });
};




////DELETE ASSET ----------------->

export const useDeleteAssetQuery = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn:deleteAsset,
        onSuccess:()=>{
            queryClient.invalidateQueries({
                queryKey:["GetAllAsset"]
            })
        }
    })
}