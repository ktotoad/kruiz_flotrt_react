import { NextResponse } from "next/server";
import { agentApiGet, agentCaughtErrorToClientFields } from "@/shared/lib/agentApi/login";

export const dynamic = "force-dynamic";

/**
 * Прокси GET {Agent}/api/Localities — справочник НП (для LocalityFromId / LocalityToId в Trips/Search).
 */
export async function GET() {
  const outboundLog = [];
  try {
    const res = await agentApiGet("/api/Localities", outboundLog);
    const text = await res.text();
    const contentType = res.headers.get("Content-Type") || "application/json";
    try {
      const payload = JSON.parse(text);
      return NextResponse.json(
        {
          ...payload,
          _agentOutboundLog: outboundLog,
        },
        {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        },
      );
    } catch {
      return new NextResponse(text, {
        status: res.status,
        headers: { "Content-Type": contentType },
      });
    }
  } catch (e) {
    const dbg = agentCaughtErrorToClientFields(e);
    return NextResponse.json(
      {
        error: "Agent API localities failed",
        _agentOutboundLog: outboundLog,
        ...dbg,
        hint:
          dbg.stage === "auth_login_fetch"
            ? "Сеть/DNS/TLS до POST /api/Auth/login"
            : dbg.stage === "agent_authenticated_get"
              ? "Логин прошёл; сбой GET /api/Localities к upstream"
              : undefined,
      },
      { status: 502 },
    );
  }
}
