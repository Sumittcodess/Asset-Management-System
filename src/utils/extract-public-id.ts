export const extractPublicId = (url: string) => {
    return url
        .replace(
            /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/v\d+\//,
            ""
        )
        .replace(/\.[^/.]+$/, "");
};