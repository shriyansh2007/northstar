import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
export async function GET() {
  const userId = await getSession();
  if (!userId) return NextResponse.json({ user: null });
  try {
    await connectDB();
    // const user = await User.findById(userId).select("name email").lean();
    const user = await User.findById(userId).select("name email");
    return NextResponse.json({ user: user ? { id: String(user._id), name: user.name, email: user.email } : null });
  } catch { return NextResponse.json({ error: "Unable to load account" }, { status: 500 }); }
}
