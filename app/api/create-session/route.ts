import { WORKFLOW_ID } from "@/lib/config";
import { supabase } from "@/lib/supabase"; // 之前创建的 supabase 客户端
// 1. 引入 Clerk 的服务端 Auth 方法
import { auth } from "@clerk/nextjs/server";
import { ProxyAgent, setGlobalDispatcher } from "undici";

// 使用 Node.js runtime（而非 edge），这样才能在本地开发时通过代理访问 OpenAI。
// Vercel 生产环境没有配置 HTTPS_PROXY，因此下面的逻辑会自动跳过，直连 OpenAI，
// 对生产环境性能没有任何影响。
export const runtime = "nodejs";

// 仅当本地开发环境配置了 HTTPS_PROXY / HTTP_PROXY 时才启用代理。
// 注意：Node.js 全局 fetch 使用内置的 undici 实例，和 node_modules 里单独安装的
// undici 包不是同一个对象，不能通过 fetch() 的 `dispatcher` 选项传递 ProxyAgent
// （会报 "invalid onRequestStart method"）。必须使用 setGlobalDispatcher 全局设置。
// Vercel 生产环境不会设置这些变量，因此该逻辑不会影响线上性能。
const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
if (proxyUrl) {
  console.log(`[create-session] Using proxy for upstream fetch: ${proxyUrl}`);
  setGlobalDispatcher(new ProxyAgent(proxyUrl));
}

interface CreateSessionRequestBody {
  workflow?: { id?: string | null } | null;
  scope?: { user_id?: string | null } | null;
  workflowId?: string | null;
  chatkit_configuration?: {
    file_upload?: {
      enabled?: boolean;
    };
  };
}

const DEFAULT_CHATKIT_BASE = "https://api.openai.com";
const SESSION_COOKIE_NAME = "chatkit_session_id";
const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export async function POST(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey)
      return new Response("Missing OpenAI API Key", { status: 500 });

    // -------------------------------------------------------------
    // 改动点 1: 支持 guest 用户
    // -------------------------------------------------------------
    const { userId, debug } = await auth();

    console.log("------- DEBUG AUTH -------");
    console.log("User ID:", userId);
    console.log("Cookies:", request.headers.get("cookie"));
    console.log("--------------------------");

    // -------------------------------------------------------------
    // 改动点 2: parse 请求体
    // -------------------------------------------------------------
    const parsedBody = await request.json();
    
    // Guest users: use stable ID from request body to preserve chat history
    // If guest_user_id is provided in the request, use it; otherwise generate a new one
    let effectiveUserId = userId;
    if (!userId) {
      effectiveUserId = parsedBody?.guest_user_id || `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      console.log("[create-session] Guest user ID:", effectiveUserId, parsedBody?.guest_user_id ? "(provided)" : "(generated)");
    }
    
    console.log("Effective User ID:", effectiveUserId);

    const resolvedWorkflowId =
      parsedBody?.workflow?.id ?? parsedBody?.workflowId ?? WORKFLOW_ID;

    // -------------------------------------------------------------
    // 改动点 3: 读取 intake data 并传递到 workflow state_variables
    // -------------------------------------------------------------
    const intakeData = parsedBody?.intake_data;
    const stateVariables: Record<string, string | number | boolean> = {};
    
    if (intakeData) {
      console.log("[create-session] Intake data received:", intakeData);
      
      // Add intake data to workflow state variables
      if (intakeData.role) stateVariables.user_role = intakeData.role;
      if (intakeData.response_style) stateVariables.response_style = intakeData.response_style;
      if (intakeData.intent) stateVariables.user_intent = intakeData.intent;
      
      console.log("[create-session] State variables:", stateVariables);
    }

    // -------------------------------------------------------------
    // 4. 发送给 OpenAI / ChatKit
    // -------------------------------------------------------------
    const upstreamUrl = `${
      process.env.CHATKIT_API_BASE || "https://api.openai.com"
    }/v1/chatkit/sessions`;

    const payload: Record<string, unknown> = {
      workflow: { 
        id: resolvedWorkflowId,
        ...(Object.keys(stateVariables).length > 0 && { state_variables: stateVariables })
      },
      user: effectiveUserId, // Use effectiveUserId (guest or authenticated)
      chatkit_configuration: parsedBody?.chatkit_configuration || {},
    };

    console.log("[create-session] Final payload being sent:", JSON.stringify(payload, null, 2));

    const upstreamResponse = await fetch(upstreamUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiApiKey}`,
        "OpenAI-Beta": "chatkit_beta=v1",
      },
      body: JSON.stringify(payload),
    });

    const upstreamJson = await upstreamResponse.json();
    console.log(
      `[Clerk+Supabase] Received response from ChatKit upstream:`,
      upstreamJson
    );

    if (!upstreamResponse.ok) {
      console.error("Upstream Error:", upstreamJson);
      return new Response(JSON.stringify(upstreamJson), {
        status: upstreamResponse.status,
      });
    }

    return new Response(JSON.stringify(upstreamJson), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Internal Error:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}

export async function GET(): Promise<Response> {
  return methodNotAllowedResponse();
}

function methodNotAllowedResponse(): Response {
  return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
    status: 405,
    headers: { "Content-Type": "application/json" },
  });
}

async function resolveUserId(request: Request): Promise<{
  userId: string;
  sessionCookie: string | null;
}> {
  const existing = getCookieValue(
    request.headers.get("cookie"),
    SESSION_COOKIE_NAME
  );
  if (existing) {
    return { userId: existing, sessionCookie: null };
  }

  const generated =
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);

  return {
    userId: generated,
    sessionCookie: serializeSessionCookie(generated),
  };
}

function getCookieValue(
  cookieHeader: string | null,
  name: string
): string | null {
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";");
  for (const cookie of cookies) {
    const [rawName, ...rest] = cookie.split("=");
    if (!rawName || rest.length === 0) {
      continue;
    }
    if (rawName.trim() === name) {
      return rest.join("=").trim();
    }
  }
  return null;
}

function serializeSessionCookie(value: string): string {
  const attributes = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${SESSION_COOKIE_MAX_AGE}`,
    "HttpOnly",
    "SameSite=Lax",
  ];

  if (process.env.NODE_ENV === "production") {
    attributes.push("Secure");
  }
  return attributes.join("; ");
}

function buildJsonResponse(
  payload: unknown,
  status: number,
  headers: Record<string, string>,
  sessionCookie: string | null
): Response {
  const responseHeaders = new Headers(headers);

  if (sessionCookie) {
    responseHeaders.append("Set-Cookie", sessionCookie);
  }

  return new Response(JSON.stringify(payload), {
    status,
    headers: responseHeaders,
  });
}

async function safeParseJson<T>(req: Request): Promise<T | null> {
  try {
    const text = await req.text();
    if (!text) {
      return null;
    }
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function extractUpstreamError(
  payload: Record<string, unknown> | undefined
): string | null {
  if (!payload) {
    return null;
  }

  const error = payload.error;
  if (typeof error === "string") {
    return error;
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }

  const details = payload.details;
  if (typeof details === "string") {
    return details;
  }

  if (details && typeof details === "object" && "error" in details) {
    const nestedError = (details as { error?: unknown }).error;
    if (typeof nestedError === "string") {
      return nestedError;
    }
    if (
      nestedError &&
      typeof nestedError === "object" &&
      "message" in nestedError &&
      typeof (nestedError as { message?: unknown }).message === "string"
    ) {
      return (nestedError as { message: string }).message;
    }
  }

  if (typeof payload.message === "string") {
    return payload.message;
  }
  return null;
}
