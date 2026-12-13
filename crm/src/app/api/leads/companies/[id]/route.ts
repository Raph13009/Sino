import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { loadCompanyDossier, updateCompanyDetails } from "@/lib/crm/manual";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      return NextResponse.json(await loadCompanyDossier(id));
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
      const company = await updateCompanyDetails(id, {
        name: body.name,
        domain: body.domain,
      });
      return NextResponse.json({ company, ...(await loadCompanyDossier(id)) });
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
