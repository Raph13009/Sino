import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { assertManualCategory, setManualStage } from "@/lib/crm/manual";

type Context = { params: Promise<{ id: string }> };

/** Sets the commercial stage and leaves the record idle. Does not start a sequence. */
export async function POST(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      const body = await request.json().catch(() => null);
      if (!body || typeof body.categoryKey !== "string") {
        return NextResponse.json({ error: "categoryKey is required" }, { status: 400 });
      }
      const record = await setManualStage(id, {
        categoryKey: assertManualCategory(body.categoryKey),
        subcategoryId: typeof body.subcategoryId === "string" ? body.subcategoryId : null,
      });
      return NextResponse.json({
        id: record.id,
        categoryKey: record.categoryKey,
        subcategoryId: record.subcategoryId,
        workflowState: record.workflowState,
        contextVersion: record.contextVersion,
      });
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
