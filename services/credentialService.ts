import { supabase } from "@/utils/supabase";

export const issueCredentialToDB = async (data: any) => {
  const { error } = await supabase.from("credentials").insert(data);

  if (error) throw error;

  return true;
};