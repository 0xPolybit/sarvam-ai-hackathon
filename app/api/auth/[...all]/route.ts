import { accounts } from "../../../../server/accounts";
import { apiPassed } from "../../../../lib/entry";

async function handle(request: Request) {
  const path = new URL(request.url).pathname.slice("/api/auth/".length);
  if (!["sign-in/social", "callback/google", "sign-out", "delete-user"].includes(path))
    return new Response(null, { status: 404 });
  if (path === "sign-in/social" && !(await apiPassed(request)))
    return new Response(null, { status: 403 });
  const service = accounts();
  if (!service) return new Response(null, { status: 503 });
  return service.auth.handler(request);
}

export { handle as GET, handle as POST };
