"use client"
import { notFound } from "next/navigation";
import { usePathname } from "@/i18n/routing";
import { getValidRoutes } from "@/utils/validRoutes";

export default function Page() {
    const pathname = usePathname();
    const parts = pathname.split("/").filter(Boolean);
    const validRoutes = getValidRoutes();
    if(parts !== validRoutes){
        notFound();
    }

    return (
        <div>page</div>
    );
}