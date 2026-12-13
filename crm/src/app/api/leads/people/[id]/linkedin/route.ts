import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { syncLinkedinHistory } from "@/lib/crm/manual";

type Context = { params: Promise<{ id: string }> };

/** Copies an existing LinkedIn thread onto the contact. Never sends. */
export async function POST(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      const body = await request.json().catch(() => ({}));
      const recordId = typeof body?.recordId === "string" ? body.recordId : null;
      return NextResponse.json(await syncLinkedinHistory(id, recordId));
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
