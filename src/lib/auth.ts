import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export const getDataFromToken = (request: NextRequest) => {
    try {
        const token = request.cookies.get("token")?.value || "";
        // Also check Authorization header for Bearer token if cookie is missing (standard API usage)
        const authHeader = request.headers.get("Authorization");
        const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : "";

        const finalToken = token || bearerToken;

        if (!finalToken) {
            throw new Error("No token provided");
        }

        const decodedToken: any = jwt.verify(finalToken, process.env.JWT_SECRET!);
        return decodedToken.id;
    } catch (error: any) {
        throw new Error(error.message);
    }
};
