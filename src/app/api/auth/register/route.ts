import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/lib/models/User";
import { connectDB } from "@/lib/db";


export async function POST(req: Request) {
  try {
    await connectDB();
    const data = await req.json();
    console.log("REGISTER DATA RECEIVED:", Object.keys(data));
    console.log("Image Length:", data.profileImage ? data.profileImage.length : 0);
    const { email, password, location, plantTypes, firstName, lastName, phone, profileImage, totalSurface, soilType } = data;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Veuillez remplir tous les champs." },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "Cet email est déjà inscrit." },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);
    await User.create({
      email,
      password: hashed,
      firstName: firstName || "",
      lastName: lastName || "",
      phone: phone || "",
      location: location || null,
      plantTypes: plantTypes || [],
      profileImage: profileImage || "",
      totalSurface: totalSurface || 0,
      soilType: soilType || ""
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Une erreur est survenue lors de l'inscription." },
      { status: 500 }
    );
  }
}
