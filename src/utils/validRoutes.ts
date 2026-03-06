import { sidebarItems } from '@/data/mock/Sidebar/sidebarData';

export const getValidRoutes = (): string[] => {
    const routes: string[] = [];

    for (const item of sidebarItems) {
        if (item.subSidebarItems?.length) {
            for (const sub of item.subSidebarItems) {
                routes.push(`${item.key}/${sub.href}`);
            }
        } else if (item.href) {
            routes.push(item.href);
        }
    }

    return routes;
};

export const matchesValidRoute = (pathname: string): boolean => {
    const validRoutes = getValidRoutes();
    const cleanPath = pathname.startsWith('/') ? pathname.slice(1) : pathname;

    if (validRoutes.includes(cleanPath)) {
        return true;
    }

    return validRoutes.some((route) => cleanPath.startsWith(route + '/'));
};
