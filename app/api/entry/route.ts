import {
  entryConfig,
  hasValidEntryCookie,
} from "../../../lib/entry";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = { "cache-control": "no-store" };
  const config = entryConfig();
  if (!config) {
    return Response.json(
      { required: false, passed: true, siteKey: null },
      { headers },
    );
  }
  const passed = await hasValidEntryCookie(request, config.secretKey);
  return Response.json(
    {
      required: true,
      passed,
      siteKey: passed ? null : config.siteKey,
    },
    { headers },
  );
}
