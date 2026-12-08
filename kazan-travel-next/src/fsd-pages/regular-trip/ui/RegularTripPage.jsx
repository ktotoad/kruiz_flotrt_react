"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AGENT_TRIPS_SCHEDULE_DATE_YMD, getAgentTripsDefaultDateRange } from "@/shared/lib/agentApi/tripsDefaults";
import styles from "./RegularTripPage.module.css";

const TRIP_TYPES = [0, 1, 2, 3];

/** Дефолт маршрута (LocalityFromId → LocalityToId), если в справочнике есть эти id. */
const DEFAULT_LOCALITY_FROM_ID = 1;
const DEFAULT_LOCALITY_TO_ID = 2;

/**
 * Параметры, которые после merge в app/api_test/trips-search уходят в Agent GET /api/Trips/Search
 * (то же, что и фактический query на бэке).
 */
function getResolvedAgentTripsSearchQuery(fromId, toId, tripType) {
  const q = new URLSearchParams();
  q.set("PassengersCount", "1");
  q.set("LocalityFromId", String(fromId));
  q.set("LocalityToId", String(toId));
  q.set("TripType", String(tripType));
  const { DateFrom, DateTo } = getAgentTripsDefaultDateRange();
  q.set("DateFrom", DateFrom);
  q.set("DateTo", DateTo);
  return q;
}

/**
 * @param {URLSearchParams} q
 * @returns {string[]}
 */
function sortedQueryLines(q) {
  return [...q.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`);
}

/**
 * Читаемое сообщение из JSON api_test/localities или api_test/trips-search при 502 от прокси.
 * @param {Record<string, unknown>} j
 */
function formatAgentApiProxyError(j) {
  const bits = [
    typeof j.error === "string" ? j.error : null,
    typeof j.stage === "string" ? `stage: ${j.stage}` : null,
    typeof j.errorName === "string" ? j.errorName : null,
    typeof j.path === "string" ? `path: ${j.path}` : null,
    typeof j.upstreamUrl === "string" ? `upstream: ${j.upstreamUrl}` : null,
    typeof j.detail === "string" ? j.detail : null,
    typeof j.causeSummary === "string" ? `underlying: ${j.causeSummary}` : null,
    typeof j.hint === "string" ? j.hint : null,
  ].filter(Boolean);
  return bits.join(" — ");
}

/**
 * Убирает служебные поля прокси из сырого JSON ответа перед показом блока «полный JSON ответа».
 * @param {Record<string, unknown>} j
 */
function stripAgentProxyMeta(j) {
  if (j == null || typeof j !== "object") return j;
  const next = { ...j };
  delete next._agentOutboundLog;
  delete next.proxyQueryString;
  delete next.proxyPath;
  return next;
}

/**
 * Исходящие запросы к Agent API с сервера (url, параметры, тип, заголовки).
 * @param {{ title: string, subtitle?: string, entries: unknown[] }} props
 */
function AgentOutboundRequestsPanel({ title, subtitle, entries }) {
  if (!entries?.length) return null;
  return (
    <div className="mb-6 rounded-lg border border-sky-200 bg-sky-50/60 p-4 shadow-sm">
      <h2 className="text-base font-semibold text-neutral-900 mb-1">{title}</h2>
      {subtitle ? <p className="text-xs text-neutral-600 mb-2">{subtitle}</p> : null}
      <p className="text-xs text-neutral-600 mb-2">
        Каждый шаг: <strong>method</strong>, <strong>fullUrl</strong>, <strong>path</strong>,{" "}
        <strong>queryParams</strong>, <strong>body</strong>/<strong>bodyJson</strong>, <strong>headers</strong> (токен
        замаскирован), <strong>tls</strong>.
      </p>
      <pre className="max-h-[32rem] overflow-auto rounded border border-sky-100 bg-white p-3 text-xs text-neutral-900 whitespace-pre-wrap break-words">
        {JSON.stringify(entries, null, 2)}
      </pre>
    </div>
  );
}

/** По умолчанию: 222 → 1 (как задано для витрины). */
function pickDefaultRouteIds(list) {
  if (!list?.length) {
    return { from: DEFAULT_LOCALITY_FROM_ID, to: DEFAULT_LOCALITY_TO_ID };
  }
  const from = list.find((x) => x.id === DEFAULT_LOCALITY_FROM_ID);
  const to = list.find((x) => x.id === DEFAULT_LOCALITY_TO_ID);
  return {
    from: from?.id ?? DEFAULT_LOCALITY_FROM_ID,
    to: to?.id ?? DEFAULT_LOCALITY_TO_ID,
  };
}

function localityLabel(x) {
  if (!x) return "";
  const code = x.shortCode ? ` (${x.shortCode})` : "";
  return `${x.name || "—"}${code} · id ${x.id}`;
}

function filterLocalitiesBySearch(list, search) {
  const s = search.trim().toLowerCase();
  if (!s) return list;
  return list.filter((x) => {
    const name = (x.name || "").toLowerCase();
    const code = (x.shortCode || "").toLowerCase();
    return name.includes(s) || code.includes(s) || String(x.id) === s;
  });
}

/**
 * Список НП: поиск + прокрутка, выбор по клику.
 */
function LocalityScrollPicker({ title, valueId, onSelect, localities, search, onSearchChange }) {
  const filtered = useMemo(() => filterLocalitiesBySearch(localities, search), [localities, search]);

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <span className="font-medium text-neutral-800">{title}</span>
      <input
        type="search"
        className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
        placeholder="Поиск: название, shortCode, id…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        autoComplete="off"
      />
      <div
        className="max-h-72 overflow-y-auto rounded border border-neutral-200 bg-white shadow-inner"
        role="listbox"
        aria-label={title}
      >
        {filtered.length === 0 ? (
          <p className="p-3 text-sm text-neutral-500">Ничего не найдено. Измените запрос.</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {filtered.map((l) => {
              const selected = valueId != null && l.id === valueId;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(l.id)}
                    className={`w-full px-3 py-2.5 text-left text-sm transition-colors ${
                      selected
                        ? "bg-sky-100 font-medium text-sky-950"
                        : "text-neutral-800 hover:bg-neutral-50"
                    }`}
                  >
                    {localityLabel(l)}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p className="text-xs text-neutral-500">
        Показано: {filtered.length} из {localities.length}
      </p>
    </div>
  );
}

/** Дата/время в МСК из ISO (PassengerTripListModel: tripDate, startTime, tripTime). */
function formatRuDate(iso) {
  if (iso == null || iso === "") return "—";
  if (typeof iso === "object") return displayScalar(iso);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow" });
}

function formatRuTimeFromIso(iso) {
  if (iso == null || iso === "") return "—";
  if (typeof iso === "object") return displayScalar(iso);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("ru-RU", {
    timeZone: "Europe/Moscow",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function tripDateCell(row) {
  return formatRuDate(row.tripDate || row.startTime || row.arrivalDate);
}

/**
 * .NET TimeSpan / interval в JSON как объект; строки и числа — как есть.
 */
function formatTravelTimeForUi(value) {
  if (value == null) return null;
  if (typeof value === "string" || typeof value === "number") {
    const s = String(value).trim();
    return s || null;
  }
  if (typeof value === "object") {
    const d = Number(value.days) || 0;
    const h = Number(value.hours) || 0;
    const m = Number(value.minutes) || 0;
    const s = Number(value.seconds) || 0;
    const parts = [];
    if (d) parts.push(`${d} д.`);
    if (h) parts.push(`${h} ч.`);
    if (m) parts.push(`${m} мин.`);
    if (s && parts.length === 0) parts.push(`${s} сек.`);
    if (parts.length) return parts.join(" ");
    if (value.ticks != null || value.milliseconds != null) {
      return JSON.stringify(value);
    }
  }
  return null;
}

function tripTimeCell(row) {
  if (row.tripTime != null) {
    if (typeof row.tripTime === "string" && String(row.tripTime).trim()) {
      return String(row.tripTime);
    }
    if (typeof row.tripTime === "object") {
      const t = formatTravelTimeForUi(row.tripTime);
      if (t) return t;
    }
  }
  return formatRuTimeFromIso(row.startTime || row.tripDate);
}

function statusString(status) {
  if (status == null) return "";
  if (typeof status === "string" || typeof status === "number" || typeof status === "boolean") {
    return String(status);
  }
  if (typeof status === "object" && !Array.isArray(status)) {
    return Object.values(status)
      .filter((v) => v != null && v !== "" && String(v) !== "0")
      .map((v) => (typeof v === "object" ? JSON.stringify(v) : String(v)))
      .join(" · ");
  }
  return String(status);
}

function statusFlags(status) {
  const s = statusString(status);
  return {
    cancelled: /отмен|cancel|cancellation/i.test(s),
    postponed: /перенес|перенос|postpon|delay/i.test(s),
  };
}

function yesNo(v) {
  return v ? "Да" : "Нет";
}

function displayScalar(v) {
  if (v == null || v === "") return "";
  if (typeof v === "object" && v !== null && !Array.isArray(v)) {
    return JSON.stringify(v);
  }
  return String(v);
}

/** «По рейсу»: номер и маршрут (PassengerTripListModel.number, .route) */
function tripRouteSummary(row) {
  const n = row.number;
  const r = row.route;
  const numStr = n == null || n === "" ? "" : `№${displayScalar(n)}`;
  const routeStr = r == null || r === "" ? "" : displayScalar(r);
  if (numStr && routeStr) return `${numStr} · ${routeStr}`;
  if (numStr) return numStr;
  if (routeStr) return routeStr;
  return row.id != null ? String(row.id) : "—";
}

/**
 * @param {object} props
 * @param {import("react").ReactNode} [props.title]
 * @param {any[]} props.rows
 */
function TripsTable({ title, rows }) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }
  return (
    <div className="overflow-x-auto mb-6 border border-neutral-200 rounded">
      {title != null && <h3 className="px-2 pt-2 pb-1 text-sm font-semibold text-neutral-800">{title}</h3>}
      <table className="w-full text-sm border-collapse min-w-[56rem]">
        <thead>
          <tr className="bg-neutral-100 text-left">
            <th className="p-2 border-b border-neutral-200 font-medium">По рейсу</th>
            <th className="p-2 border-b border-neutral-200 font-medium">Название направления (куда)</th>
            <th className="p-2 border-b border-neutral-200 font-medium">Дата</th>
            <th className="p-2 border-b border-neutral-200 font-medium">Время</th>
            <th className="p-2 border-b border-neutral-200 font-medium">Отменён</th>
            <th className="p-2 border-b border-neutral-200 font-medium">Перенесён</th>
            <th className="p-2 border-b border-neutral-200 font-medium">Прочее</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const f = statusFlags(row.status);
            const travelLabel = formatTravelTimeForUi(row.travelTime);
            const key = row.id != null ? `t-${row.id}-${i}` : `t-r-${i}`;
            return (
              <tr key={key} className="align-top">
                <td className="p-2 border-b border-neutral-100 max-w-[14rem]">{tripRouteSummary(row)}</td>
                <td className="p-2 border-b border-neutral-100 max-w-[12rem]">
                  <div className="font-medium">
                    {row.localityTo == null || row.localityTo === "" ? "—" : displayScalar(row.localityTo)}
                  </div>
                  {(row.regionTo || row.regionDistrictTo) && (
                    <div className="text-xs text-neutral-500">
                      {[row.regionTo, row.regionDistrictTo].map((v) => displayScalar(v)).filter(Boolean).join(" · ")}
                    </div>
                  )}
                </td>
                <td className="p-2 border-b border-neutral-100 whitespace-nowrap">{tripDateCell(row)}</td>
                <td className="p-2 border-b border-neutral-100 whitespace-nowrap">{tripTimeCell(row)}</td>
                <td className="p-2 border-b border-neutral-100 whitespace-nowrap">{yesNo(f.cancelled)}</td>
                <td className="p-2 border-b border-neutral-100 whitespace-nowrap">{yesNo(f.postponed)}</td>
                <td className="p-2 border-b border-neutral-100 max-w-[12rem] text-xs text-neutral-700">
                  {statusString(row.status) ? <span>Статус: {statusString(row.status)}</span> : "—"}
                  {row.busName != null &&
                    (typeof row.busName === "string" || typeof row.busName === "number") &&
                    String(row.busName) !== "" && (
                      <span className="block mt-1">{String(row.busName)}</span>
                    )}
                  {travelLabel && <span className="block mt-1">В пути: {travelLabel}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function RegularTripPage() {
  const [localities, setLocalities] = useState([]);
  const [fromId, setFromId] = useState(null);
  const [toId, setToId] = useState(null);
  const [byTripType, setByTripType] = useState(() => Object.fromEntries(TRIP_TYPES.map((t) => [t, null])));
  const [err, setErr] = useState(null);
  const [locErr, setLocErr] = useState(null);
  const [loadingLoc, setLoadingLoc] = useState(true);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [localitiesOutboundLog, setLocalitiesOutboundLog] = useState(null);
  const [tripsOutboundByType, setTripsOutboundByType] = useState(() => ({}));

  useEffect(() => {
    setLoadingLoc(true);
    setLocErr(null);
    setLocalitiesOutboundLog(null);
    fetch("/api_test/localities", { cache: "no-store" })
      .then(async (r) => {
        const t = await r.text();
        if (!r.ok) {
          try {
            const j = JSON.parse(t);
            if (Array.isArray(j._agentOutboundLog)) {
              setLocalitiesOutboundLog(j._agentOutboundLog);
            }
            setLocErr(formatAgentApiProxyError(j) || t || `HTTP ${r.status}`);
          } catch {
            setLocErr(t || `HTTP ${r.status}`);
          }
          return;
        }
        const j = JSON.parse(t);
        setLocalitiesOutboundLog(
          Array.isArray(j._agentOutboundLog) ? j._agentOutboundLog : null,
        );
        const list = (j.data || []).filter((x) => x && x.isActive !== false);
        setLocalities(list);
        const kb = pickDefaultRouteIds(list);
        setFromId(kb.from);
        setToId(kb.to);
      })
      .catch((e) => {
        setLocErr(String(e));
      })
      .finally(() => setLoadingLoc(false));
  }, []);

  const fetchTrips = useCallback((from, to) => {
    if (from == null || to == null) return;
    setLoadingTrips(true);
    setErr(null);
    setTripsOutboundByType({});
    setByTripType(() => Object.fromEntries(TRIP_TYPES.map((t) => [t, null])));

    const baseQ = new URLSearchParams();
    baseQ.set("PassengersCount", "1");
    baseQ.set("LocalityFromId", String(from));
    baseQ.set("LocalityToId", String(to));

    void Promise.all(
      TRIP_TYPES.map(async (tripType) => {
        const q = new URLSearchParams(baseQ);
        q.set("TripType", String(tripType));
        const r = await fetch(`/api_test/trips-search?${q.toString()}`, { cache: "no-store" });
        const t = await r.text();
        if (!r.ok) {
          let msg = t;
          let errBody = null;
          try {
            const j = JSON.parse(t);
            errBody = j;
            msg = `${formatAgentApiProxyError(j) || t || r.status} (${r.status})`;
          } catch {
            msg = t || `HTTP ${r.status}`;
          }
          return { tripType, err: msg, errBody };
        }
        try {
          const j = JSON.parse(t);
          return {
            tripType,
            data: Array.isArray(j.data) ? j.data : [],
            count: j.count,
            fullJson: stripAgentProxyMeta(j),
            outboundLog: Array.isArray(j._agentOutboundLog) ? j._agentOutboundLog : null,
            proxyQueryString: typeof j.proxyQueryString === "string" ? j.proxyQueryString : null,
          };
        } catch {
          return { tripType, err: "Ответ не JSON" };
        }
      }),
    )
      .then((list) => {
        const nextOutbound = {};
        for (const x of list) {
          if ("outboundLog" in x && x.outboundLog != null && x.tripType != null) {
            nextOutbound[x.tripType] = {
              log: x.outboundLog,
              proxyQueryString: x.proxyQueryString,
            };
          }
        }
        setTripsOutboundByType(nextOutbound);

        const next = Object.fromEntries(
          list.map((x) => {
            if (x.err != null) {
              return [
                x.tripType,
                { error: x.err, errBody: x.errBody != null ? x.errBody : undefined },
              ];
            }
            return [x.tripType, { data: x.data, count: x.count, fullJson: x.fullJson }];
          }),
        );
        setByTripType(next);
        const allErr = list.filter((x) => x.err);
        if (allErr.length === list.length) {
          setErr(allErr.map((x) => `TripType ${x.tripType}: ${x.err}`).join("\n"));
        } else {
          setErr(null);
        }
      })
      .catch((e) => {
        setErr(String(e));
        setTripsOutboundByType({});
        setByTripType(() => Object.fromEntries(TRIP_TYPES.map((t) => [t, { error: String(e) }])));
      })
      .finally(() => {
        setLoadingTrips(false);
      });
  }, []);

  useEffect(() => {
    if (loadingLoc) return;
    if (fromId == null || toId == null) {
      setLoadingTrips(false);
      if (!locErr) setErr("Нет населённых пунктов для отбора");
      return;
    }
    fetchTrips(fromId, toId);
  }, [loadingLoc, fromId, toId, locErr, fetchTrips]);

  const requestParamsPreview = useMemo(() => {
    if (fromId == null || toId == null) return null;
    return TRIP_TYPES.map((tt) => {
      const q = getResolvedAgentTripsSearchQuery(fromId, toId, tt);
      return {
        tripType: tt,
        fullQuery: q.toString(),
        lines: sortedQueryLines(q),
      };
    });
  }, [fromId, toId]);

  return (
    <main id="page" className="page">
      <section className="container py-8 max-w-6xl mx-auto">
        <h1 className="requisites__title title mb-2">
          Рейсы <span className={styles.hiddenTest}>(тест Agent API)</span>
        </h1>

        <div className="mb-4 rounded border border-amber-200 bg-amber-50/90 p-4 text-sm text-neutral-800">
          <p className="font-semibold mb-2">Проверка расписания (Biletion, не для продажи)</p>
          <p className="text-sm font-medium text-neutral-900 mb-2">
            По умолчанию маршрут: LocalityFromId={DEFAULT_LOCALITY_FROM_ID} → LocalityToId={DEFAULT_LOCALITY_TO_ID}
          </p>
          <p className="text-xs text-neutral-700 leading-relaxed">
            Боевой URL: <code className="bg-white/80 px-1 rounded">https://agentapi.biletion.ru/</code>. На
            коммерческие теплоходы сейчас открыт один день поиска —{" "}
            <strong>{AGENT_TRIPS_SCHEDULE_DATE_YMD}</strong> (дата в коде/на сервере:{" "}
            <code className="text-xs">AGENT_TRIPS_SEARCH_DATE</code>). Квота на рейс для агентов: 10 мест.
            Типовые направления: Казань — Болгар; Казань — Свияжск; Казань — Свияжск (с заходом в Ниж. Услон);
            обратно: Болгар — Казань; Свияжск — Казань; Свияжск — Казань (с заходом в Ниж. Услон).
          </p>
        </div>

        <p className={`text-neutral-600 mb-4 text-sm ${styles.hiddenTest}`}>
          Сначала <code className="text-xs bg-neutral-100 px-1">/api/Localities</code>, затем{" "}
          <code className="text-xs bg-neutral-100 px-1">/api/Trips/Search</code> с{" "}
          <code className="text-xs bg-neutral-100 px-1">LocalityFromId</code>,{" "}
          <code className="text-xs bg-neutral-100 px-1">LocalityToId</code> и датой{" "}
          {AGENT_TRIPS_SCHEDULE_DATE_YMD} (через прокси подставляются DateFrom/DateTo).
        </p>

        {loadingLoc && <p className="text-neutral-500 mb-4">Загрузка справочника населённых пунктов…</p>}
        {locErr && (
          <pre className="bg-red-50 text-red-800 p-4 rounded text-sm whitespace-pre-wrap mb-4">
            {locErr}
          </pre>
        )}

        {!loadingLoc && localities.length > 0 && (
          <div className="mb-8 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
            <h2 className="text-base font-semibold text-neutral-900 mb-1">
              Населённые пункты <span className="text-neutral-500 font-normal text-sm">(GET /api/Localities)</span>
            </h2>
            <p className="text-xs text-neutral-600 mb-4">
              Выберите направление до запроса рейсов. Список с поиском и прокруткой; клик по строке — выбор.
            </p>
            <div className="grid gap-6 lg:grid-cols-2">
              <LocalityScrollPicker
                title="Откуда"
                valueId={fromId}
                onSelect={setFromId}
                localities={localities}
                search={searchFrom}
                onSearchChange={setSearchFrom}
              />
              <LocalityScrollPicker
                title="Куда"
                valueId={toId}
                onSelect={setToId}
                localities={localities}
                search={searchTo}
                onSearchChange={setSearchTo}
              />
            </div>
          </div>
        )}

        {requestParamsPreview != null && (
          <div className="mb-6 rounded border border-dashed border-neutral-300 bg-neutral-50/80 p-4 text-sm">
            <h2 className="text-base font-semibold text-neutral-900 mb-2">
              Параметры запроса к Agent API
            </h2>
            <p className="text-xs text-neutral-600 mb-3">
              Итоговая строка к <code className="text-xs">GET /api/Trips/Search</code> (после прокси{" "}
              <code className="text-xs">/api_test/trips-search</code>): в URL с браузера — без дат, сервер
              подставляет <code className="text-xs">DateFrom</code> и <code className="text-xs">DateTo</code> (дата:{" "}
              {AGENT_TRIPS_SCHEDULE_DATE_YMD}).
            </p>
            <p className="text-xs text-neutral-600 mb-3">
              Заголовки к API (не в query): <code className="text-xs">Authorization: Bearer …</code>, при
              необходимости <code className="text-xs">companyId</code>.
            </p>
            {requestParamsPreview.map(({ tripType, fullQuery, lines }) => (
              <div key={tripType} className="mb-4 last:mb-0">
                <div className="text-xs font-semibold text-neutral-800">TripType = {tripType}</div>
                <ul className="mt-1 list-inside list-disc text-xs text-neutral-800 font-mono">
                  {lines.map((line, idx) => (
                    <li key={`${tripType}-${idx}`} className="break-all">
                      {line}
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-neutral-500">Строка запроса:</p>
                <pre className="mt-0.5 overflow-x-auto whitespace-pre-wrap break-all rounded bg-white p-2 text-xs text-neutral-900 ring-1 ring-neutral-200">
                  {fullQuery}
                </pre>
              </div>
            ))}
            <p className="text-xs text-neutral-500 mt-2">
              В браузерный URL даты не передаются — их добавляет <code>route.js</code> (как в{" "}
              <code>getAgentTripsDefaultDateRange</code>).
            </p>
          </div>
        )}

        <AgentOutboundRequestsPanel
          title="Исходящие запросы к Agent API (сервер) — справочник Localities"
          subtitle="Порядок: POST /api/Auth/login, затем GET /api/Localities. Совпадает с тем, что уходит на agent base URL."
          entries={localitiesOutboundLog || []}
        />

        {TRIP_TYPES.map((tt) => {
          const pack = tripsOutboundByType[tt];
          if (!pack?.log?.length) return null;
          return (
            <AgentOutboundRequestsPanel
              key={tt}
              title={`Исходящие запросы к Agent API (сервер) — Trips/Search, TripType = ${tt}`}
              subtitle={
                pack.proxyQueryString != null
                  ? `Запрос из браузера к прокси: GET /api_test/trips-search?${pack.proxyQueryString}`
                  : undefined
              }
              entries={pack.log}
            />
          );
        })}

        {(loadingTrips || (loadingLoc && (fromId == null || toId == null))) && (
          <p className="text-neutral-500 mb-4">Загрузка…</p>
        )}
        {err && !locErr && (
          <pre className="bg-red-50 text-red-800 p-4 rounded text-sm whitespace-pre-wrap mb-4">
            {err}
          </pre>
        )}

        {TRIP_TYPES.map((tt) => {
          const v = byTripType[tt];
          return (
            <div key={tt} className="mb-8">
              <h2 className="text-base font-semibold text-neutral-900 mb-2">TripType = {tt}</h2>
              {v == null && loadingTrips && (
                <p className="text-sm text-neutral-500">Ожидаю ответ…</p>
              )}
              {v != null && "error" in v && (
                <>
                  <pre className="bg-red-50 text-red-800 p-3 rounded text-sm mb-2 whitespace-pre-wrap">
                    {v.error}
                  </pre>
                  {v.errBody != null && (
                    <div className="mb-3">
                      <h3 className="text-sm font-medium text-neutral-800 mb-1">JSON ошибки (если есть)</h3>
                      <pre className="max-h-80 overflow-auto rounded border border-red-200 bg-red-50/50 p-3 text-xs text-red-950">
                        {JSON.stringify(v.errBody, null, 2)}
                      </pre>
                    </div>
                  )}
                </>
              )}
              {v != null && "data" in v && (
                <>
                  <p className="text-xs text-neutral-500 mb-1">
                    Записей: {Array.isArray(v.data) ? v.data.length : 0}
                    {v.count != null && ` · count: ${String(v.count)}`}
                  </p>
                  {Array.isArray(v.data) && v.data.length > 0 ? (
                    <TripsTable rows={v.data} />
                  ) : (
                    !("error" in v) && !loadingTrips && (
                      <p className="text-neutral-600 text-sm">Нет рейсов.</p>
                    )
                  )}
                  {v.fullJson != null && (
                    <div className="mt-4">
                      <h3 className="text-sm font-medium text-neutral-800 mb-1">Полный JSON ответа</h3>
                      <pre className="max-h-[32rem] overflow-auto rounded border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-900">
                        {JSON.stringify(v.fullJson, null, 2)}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}

        <h2 className="text-lg font-semibold text-neutral-900 mb-2 mt-10">Сводка ответов (все TripType)</h2>
        <pre className="max-h-[40vh] overflow-auto rounded border border-neutral-200 bg-neutral-100 p-4 text-xs text-neutral-900">
          {Object.keys(byTripType).length && !loadingTrips
            ? JSON.stringify(byTripType, null, 2)
            : loadingTrips
              ? "…"
              : "{}"}
        </pre>
      </section>
    </main>
  );
}
