
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { NextResponse } from "next/server";

const redis = Redis.fromEnv();

const limiters = {
  chat: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 m"),
    analytics: false,
    prefix: "empowerix:chat",
    timeout: 0,
  }),

  contact: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, "15 m"),
    analytics: false,
    prefix: "empowerix:contact",
    timeout: 0,
  }),

  globalChat: new Ratelimit({
    redis,
    limiter: Ratelimit.fixedWindow(300, "1 d"),
    analytics: false,
    prefix: "empowerix:global-chat",
    timeout: 0,
  }),

  globalContact: new Ratelimit({
    redis,
    limiter: Ratelimit.fixedWindow(50, "1 d"),
    analytics: false,
    prefix: "empowerix:global-contact",
    timeout: 0,
  }),
};

export async function protectAPI(
  request: Request,
  type: "chat" | "contact"
) {
  try {
    const ip =
      request.headers
        .get("x-vercel-forwarded-for")
        ?.split(",")[0]
        ?.trim() || "unknown";

    const result = await limiters[type].limit(ip);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(
              Math.max(
                1,
                Math.ceil(
                  (result.reset - Date.now()) / 1000
                )
              )
            ),
          },
        }
      );
    }

    const globalLimiter =
      type === "chat"
        ? limiters.globalChat
        : limiters.globalContact;

    const globalResult =
      await globalLimiter.limit("all-visitors");

    if (!globalResult.success) {
      return NextResponse.json(
        {
          error: "Daily service limit reached. Please try again later.",
        },
        { status: 429 }
      );
    }

    return null;

  } catch (error) {
    console.error("Rate limiting failed:", error);

    return NextResponse.json(
      {
        error: "Service temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}
