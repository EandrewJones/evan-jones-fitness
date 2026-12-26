import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
    index('routes/today.tsx'),
    route('workout', 'routes/workout.tsx'),
    route('library', 'routes/library.tsx'),
    route('progress', 'routes/progress.tsx'),
    route('settings', 'routes/settings.tsx'),
] satisfies RouteConfig
