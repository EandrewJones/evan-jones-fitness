import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
    index('routes/today.tsx'),
    route('progress', 'routes/progress.tsx'),
    route('rules', 'routes/rules.tsx'),
] satisfies RouteConfig
