import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/http";
const schema=z.object({email:z.string().email(),password:z.string().min(8).max(72)});
export async function POST(req:Request){const limit=await checkRateLimit(getClientIp(req));if(!limit.success)return NextResponse.json({error:"Too many attempts"},{status:429});const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid email or password"},{status:400});try{await connectDB();const user=await User.findOne({email:parsed.data.email.toLowerCase()});if(!user||!await bcrypt.compare(parsed.data.password,user.passwordHash))return NextResponse.json({error:"Invalid email or password"},{status:401});await createSession(String(user._id));return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Login unavailable"},{status:500});}}
