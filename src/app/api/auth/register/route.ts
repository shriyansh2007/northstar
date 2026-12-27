import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/http";
const schema=z.object({name:z.string().trim().min(2).max(80),email:z.string().email().max(200),password:z.string().min(8).max(72)});
export async function POST(req:Request){const limit=await checkRateLimit(getClientIp(req));if(!limit.success)return NextResponse.json({error:"Too many attempts"},{status:429});const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Please provide a valid name, email and password"},{status:400});try{await connectDB();const email=parsed.data.email.toLowerCase();if(await User.exists({email}))return NextResponse.json({error:"An account with this email already exists"},{status:409});const user=await User.create({name:parsed.data.name,email,passwordHash:await bcrypt.hash(parsed.data.password,12)});await createSession(String(user._id));return NextResponse.json({ok:true},{status:201});}catch{return NextResponse.json({error:"Could not create account"},{status:500});}}
