import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/_authenticated")({ beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }); }, component: () => <Outlet /> });
