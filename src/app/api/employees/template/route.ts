import { NextRequest,NextResponse } from "next/server";
import { entityContext } from "@/features/master-data/server";
import { canManageEmployeeDirectory } from "@/lib/auth/permissions";
import { employeeDemographicsXlsx } from "@/features/master-data/employee-export";
import { readableXlsx } from "@/lib/xlsx-readability";
import { todayWita } from "@/lib/domain/validity";
export async function GET(request:NextRequest) {
  const c=await entityContext("pegawai",request.nextUrl.searchParams.get("branch")||undefined).catch(()=>null);
  if(!c||!canManageEmployeeDirectory(c.scopes,c.branch))return NextResponse.json({error:"Template hanya tersedia untuk HRGA dan Super Admin."},{status:403});
  const bytes=await readableXlsx(await employeeDemographicsXlsx([],c.branch,todayWita(),{},{profiles:[],placements:[]},true));
  return new NextResponse(new Uint8Array(bytes),{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":'attachment; filename="Template Demografi Pegawai VALIDA.xlsx"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
