//Delete file action
// let dynamicUrl:string = ""
// export async function deleteFileSubmitAction(formData: FormData) {
//     try {
//         const token = await getAccessCookie();

//         const result = await axiosInstance.post(
//             `/delete`,
//             formData,
//             {
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                 },
//             }
//         );
//         dynamicUrl=result.data
//         return result.data;

//     } catch (error: any) {
//         console.error("FULL ERROR:", error.response?.data || error.message);
//         return {
//             success: false,
//             message: error.response?.data?.message || error.message,
//             data: null
//         };
//     }
// }