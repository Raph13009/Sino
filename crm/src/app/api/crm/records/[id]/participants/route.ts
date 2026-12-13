import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { addOpportunityContact } from "@/lib/crm/manual";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      const body = await request.json().catch(() => null);
      if (!body || typeof body.personId !== "string") return NextResponse.json({ error: "personId is required" }, { status: 400 });
      return NextResponse.json(await addOpportunityContact(id, body.personId), { status: 201 });
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
