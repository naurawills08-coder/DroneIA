import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Crop from "@/lib/models/Crop";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        await connectDB();
        const crops = await Crop.find({}).sort({ name: 1 });
        return NextResponse.json({ success: true, data: crops });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch crops" }, { status: 500 });
    }
}
