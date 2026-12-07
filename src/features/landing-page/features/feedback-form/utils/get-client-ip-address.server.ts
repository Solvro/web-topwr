import { headers } from "next/headers";
import "server-only";

export async function getClientIpAddress() {
  const requestHeaders = await headers();
  const lastForwardedIpAddress = requestHeaders
    .get("x-forwarded-for")
    ?.split(",")
    .at(-1)
    ?.trim();
  if (lastForwardedIpAddress === undefined || lastForwardedIpAddress === "") {
    return null;
  }
  return lastForwardedIpAddress;
}
