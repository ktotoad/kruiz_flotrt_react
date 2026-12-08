import { NextResponse } from "next/server";
import { agentCaughtErrorToClientFields, agentApiGet } from "@/shared/lib/agentApi/login";
import { getAgentTripsDefaultDateRange } from "@/shared/lib/agentApi/tripsDefaults";

export const dynamic = "force-dynamic";

/**
 * Прокси GET {Agent}/api/Trips/Search. По умолчанию: PassengersCount=1, даты — см. getAgentTripsDefaultDateRange (11.06.2026), без Z.
 */
export async function GET(request) {
  const inParams = new URLSearchParams(new URL(request.url).search);

  if (!inParams.has("PassengersCount")) {
    inParams.set("PassengersCount", "1");
  }
  const { DateFrom, DateTo } = getAgentTripsDefaultDateRange();
  if (!inParams.has("DateFrom")) inParams.set("DateFrom", DateFrom);
  if (!inParams.has("DateTo")) inParams.set("DateTo", DateTo);

  const q = inParams.toString();
  const path = `/api/Trips/Search?${q}`;

  const outboundLog = [];
  try {
    const res = await agentApiGet(path, outboundLog);
    const text = await res.text();
    const contentType = res.headers.get("Content-Type") || "application/json";
    try {
      const payload = JSON.parse(text);
      return NextResponse.json(
        {
          ...payload,
          _agentOutboundLog: outboundLog,
          proxyQueryString: q,
          proxyPath: path.split("?")[0],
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
        error: "Agent API trips search failed",
        path: path.split("?")[0],
        proxyQueryString: q,
        _agentOutboundLog: outboundLog,
        ...dbg,
        hint:
          dbg.stage === "auth_login_fetch"
            ? "Сеть/DNS/TLS до POST /api/Auth/login"
            : dbg.stage === "agent_authenticated_get"
              ? "Логин прошёл; сбой GET /api/Trips/Search к upstream"
              : undefined,
      },
      { status: 502 },
    );
  }
}
