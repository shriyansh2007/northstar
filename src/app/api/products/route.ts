import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { cached } from "@/lib/redis";
const querySchema=z.object({q:z.string().max(100).optional(),category:z.string().max(40).optional(),page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(40).default(20)});
export async function GET(request:Request){try{const url=new URL(request.url);const parsed=querySchema.safeParse(Object.fromEntries(url.searchParams));if(!parsed.success)return NextResponse.json({error:"Invalid query parameters"},{status:400});const {q,category,page,limit}=parsed.data;const key=`products:${JSON.stringify(parsed.data)}`;const result=await cached(key,45,async()=>{await connectDB();const filter:any={};if(q)filter.$text={$search:q};if(category)filter.category=category;const [items,total]=await Promise.all([Product.find(filter).sort({featured:-1,createdAt:-1}).skip((page-1)*limit).limit(limit).select("name slug price image category").lean(),Product.countDocuments(filter)]);return {items,total,page,pages:Math.ceil(total/limit)};});return NextResponse.json(result,{headers:{"Cache-Control":"public, s-maxage=30, stale-while-revalidate=60"}});}catch{return NextResponse.json({error:"Unable to load products"},{status:500});}}
