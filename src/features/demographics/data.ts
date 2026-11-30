import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { DataRow } from "@/features/master-data/server";

export async function employeeDemographicData(db:SupabaseClient,branch:string,rows:DataRow[]) {
  const profiles:DataRow[]=[],placements:DataRow[]=[];
  for (let start=0;start<rows.length;start+=200) {
    const ids=rows.slice(start,start+200).map(r=>String(r.id));
    const {data,error}=await db.from("employee_demographic_profiles").select("employee_id,gender").eq("branch_code",branch).in("employee_id",ids);
    if(error)throw Error("Data demografi belum dapat dimuat.");profiles.push(...data||[]);
    for(let page=0;page<11;page++) {
      const {data,error}=await db.from("employee_work_placements").select("*").eq("branch_code",branch).in("employee_id",ids).order("start_date",{ascending:false,nullsFirst:false}).order("id").range(page*1000,(page+1)*1000-1);
      if(error)throw Error("Data penempatan belum dapat dimuat.");placements.push(...data||[]);
      if(placements.length>10000)throw Error("Lebih dari 10.000 penempatan. Persempit filter ekspor.");
      if(!data?.length||data.length<1000)break;
      if(page===10)throw Error("Data penempatan belum lengkap.");
    }
  }
  return {profiles,placements};
}
