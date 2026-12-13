import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { loadPersonDossier } from "@/lib/crm/manual";
import { updateManualPerson } from "@/lib/leads/manualImport";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      return NextResponse.json(await loadPersonDossier(id));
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
      await updateManualPerson(id, {
        firstName: body.firstName,
        lastName: body.lastName,
        title: body.title,
        email: body.email,
        linkedinUrl: body.linkedinUrl,
        phone: body.phone,
        companyName: body.company,
        companyDomain: body.companyDomain,
        status: body.status,
        notes: body.notes,
      });
      return NextResponse.json(await loadPersonDossier(id));
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    if (error instanceof Error && error.name !== "CrmNotFoundError" && error.name !== "CrmConflictError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return crmOperationErrorResponse(error);
  }
}
