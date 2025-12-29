import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";

export async function GET(request: Request) {
    try {
        await connectDB();
        const token = request.headers.get("Authorization")?.split(" ")[1];

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || "secret_key_change_me");
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: user });

    } catch (error) {
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        await connectDB();
        const token = request.headers.get("Authorization")?.split(" ")[1];

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || "secret_key_change_me");
        const { firstName, lastName, phone, location, plantTypes, profileImage, totalSurface, soilType } = await request.json();

        const user = await User.findById(decoded.id);

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Update fields
        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.phone = phone || user.phone;
        user.location = location || user.location;
        user.plantTypes = plantTypes || user.plantTypes;
        user.profileImage = profileImage || user.profileImage;
        user.totalSurface = totalSurface || user.totalSurface;
        user.soilType = soilType || user.soilType;

        await user.save();

        return NextResponse.json({ success: true, data: user });

    } catch (error) {
        console.error("Profile update error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
