import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { loadRecordSide } from "@/lib/crm/manual";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      return NextResponse.json(await loadRecordSide(id));
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
