import { createClient } from "@/lib/supabase/server";

interface LogActivityParams {
  companyId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
}

export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    const supabase = await createClient();

    const { error } = await supabase.from("activity_logs").insert({
      company_id: params.companyId,
      user_id: params.userId,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId || null,
      details: params.details || null,
    });

    if (error) {
      console.error("Failed to log activity:", error);
    }
  } catch (err) {
    console.error("Activity logging error:", err);
  }
}
