import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAssetAssignment } from "../TanAction/asset-assignment";
import { AssetAssignmentInput } from "@/types/AssestType";



export const useCreateAssetAssignmentQuery = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ assetId, data }: AssetAssignmentInput) =>
            createAssetAssignment(assetId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["GetAllAsset"]
            });
        },
    });
};