import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { mergeCompanies } from "@/lib/crm/manual";

type Context = { params: Promise<{ id: string }> };

/** Moves this company's contacts onto another company and removes this one. */
export async function POST(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      const body = await request.json().catch(() => null);
      const targetCompanyId = typeof body?.targetCompanyId === "string" ? body.targetCompanyId : "";
      if (!targetCompanyId) return NextResponse.json({ error: "targetCompanyId is required" }, { status: 400 });
      const result = await mergeCompanies(id, targetCompanyId);
      return NextResponse.json(result);
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
