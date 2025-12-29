import { connectDB } from "@/lib/db";
import Prediction from "@/lib/models/Prediction";
import { getDataFromToken } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const userId = getDataFromToken(request);
        await connectDB();

        // Fetch predictions but exclude the heavy 'image' field for list view to save bandwidth
        const predictions = await Prediction.find({ userId })
            .select("-image") // Exclude image field
            .sort({ createdAt: -1 });

        return NextResponse.json({
            success: true,
            data: predictions
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
