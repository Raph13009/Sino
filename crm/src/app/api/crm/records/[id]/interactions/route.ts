import { NextRequest, NextResponse } from "next/server";
import { authContextErrorResponse, withOrgContext } from "@/lib/auth/context";
import { crmOperationErrorResponse } from "@/lib/crm/api";
import { logManualInteraction } from "@/lib/crm/manual";

type Context = { params: Promise<{ id: string }> };

/** Records a past interaction on this opportunity. Never sends. */
export async function POST(request: NextRequest, { params }: Context) {
  try {
    return await withOrgContext(request, async () => {
      const { id } = await params;
      const body = await request.json().catch(() => null);
      if (!body || typeof body.personId !== "string" || typeof body.channel !== "string" || typeof body.direction !== "string" || typeof body.body !== "string") {
        return NextResponse.json({ error: "personId, channel, direction and body are required" }, { status: 400 });
      }
      const occurredAt = new Date(typeof body.occurredAt === "string" ? body.occurredAt : "");
      const interaction = await logManualInteraction({
        personId: body.personId,
        recordId: id,
        channel: body.channel,
        direction: body.direction,
        body: body.body,
        occurredAt,
      });
      return NextResponse.json({ interaction }, { status: 201 });
    });
  } catch (error) {
    const auth = authContextErrorResponse(error);
    if (auth) return auth;
    return crmOperationErrorResponse(error);
  }
}
