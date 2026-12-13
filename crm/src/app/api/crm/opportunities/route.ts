import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { assertManualCategory, openManualOpportunity } from "@/lib/crm/manual";

/** Opens a CRM record by hand. Does not enroll a campaign and does not send. */
export async function POST(request: NextRequest) {
  try {
    return await withOrgContext(request, async () => {
      const body = await request.json().catch(() => null);
      if (!body || typeof body.personId !== "string" || typeof body.title !== "string") {
        return NextResponse.json({ error: "personId and title are required" }, { status: 400 });
      }
      const participantIds = Array.isArray(body.participantIds)
        ? body.participantIds.filter((id: unknown): id is string => typeof id === "string")
        : [];
      const categoryKey = typeof body.categoryKey === "string" ? assertManualCategory(body.categoryKey) : "interested";
      const result = await openManualOpportunity({
        personId: body.personId,
        title: body.title,
        categoryKey,
        participantIds,
      });
      return NextResponse.json(result, { status: 201 });
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
