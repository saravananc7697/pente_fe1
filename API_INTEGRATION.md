# API Integration Documentation

## Overview
This project uses @tanstack/react-query for data fetching and axios for HTTP requests. All API functions are properly typed using TypeScript based on the `api-contract.ts` file.

## Project Structure

```
src/
├── lib/
│   └── api-client.ts          # Axios instance with request/response interceptors
├── services/
│   ├── projects.service.ts    # Project & Pages API functions
│   ├── components.service.ts  # Components & Categories API functions
│   ├── designSystem.service.ts# Design System API functions
│   └── media.service.ts       # Media management API functions
├── hooks/
│   └── api/
│       ├── useProjects.ts     # React Query hooks for projects
│       ├── useComponents.ts   # React Query hooks for components
│       ├── useDesignSystem.ts # React Query hooks for design systems
│       ├── useMedia.ts        # React Query hooks for media
│       └── index.ts           # Barrel export for all API hooks
└── types/
    └── api-contract.ts        # TypeScript types for API requests/responses
```

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Usage Examples

### Using React Query Hooks

```typescript
import { useListProjects, useDeleteProject } from '@/hooks/api';

function ProjectsPage() {
  // Fetch data
  const { data, isLoading, error } = useListProjects();
  const projects = data?.success ? data.data.projects : [];

  // Mutations
  const deleteProject = useDeleteProject({
    onSuccess: () => {
      console.log('Project deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting project:', error);
    },
  });

  const handleDelete = (projectId: string) => {
    deleteProject.mutate(projectId);
  };

  return (
    // Your JSX here
  );
}
```

### Calling Service Functions Directly

```typescript
import { projectsService } from '@/services/projects.service';

async function fetchProjectsManually() {
  try {
    const response = await projectsService.listProjects({ page: 1, limit: 10 });
    if (response.success) {
      console.log('Projects:', response.data.projects);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}
```

## Available API Modules

### Projects Module
- `useListProjects()` - List all projects
- `useGetProjectPages()` - Get pages for a project
- `useCreateProject()` - Create a new project
- `useCreatePage()` - Create a new page
- `useSavePageNode()` - Save page structure
- `useUpdateBreakpoints()` - Update project breakpoints
- `useUpdatePlugins()` - Update project plugins
- `useToggleProjectTemplate()` - Toggle template status
- `useDeleteProject()` - Delete a project

### Components Module
- `useListComponents()` - List all components
- `useGetComponentById()` - Get component by ID
- `useCreateComponent()` - Create a new component
- `useUpdateComponent()` - Update component metadata
- `useUpdateComponentNode()` - Update component structure
- `useDeleteComponent()` - Delete a component

### Categories Module
- `useListCategories()` - List all categories
- `useGetCategoryById()` - Get category by ID
- `useCreateCategory()` - Create a new category
- `useUpdateCategory()` - Update a category
- `useRemoveCategory()` - Delete a category

### Design System Module
- `useGetDesignSystemPresets()` - Get design system presets
- `useUpdateDesignSystem()` - Update design system for a project

### Media Module
- `useListMedia()` - List all media items
- `useUploadMedia()` - Upload a new media file
- `useDeleteMedia()` - Delete a media item

## Request/Response Interceptors

All API calls automatically log:
- **Request**: Method, URL, params, data, headers
- **Response**: Status, data
- **Errors**: Status, message, error data

Check the browser console with `[API Request Interceptor]` and `[API Response Interceptor]` prefixes.

## Error Handling

The axios client automatically handles:
- 401 Unauthorized - Redirects to login
- 403 Forbidden - Access denied
- 404 Not Found - Resource not found
- 500 Internal Server Error

## Type Safety

All API calls are fully typed using TypeScript. The types are automatically imported from `api-contract.ts`:

```typescript
import type {
  ListProjectsResponse,
  CreateProjectRequest,
  ProjectEntity,
} from '@/types/api-contract';
```

## Query Client Configuration

The QueryClient is configured in `main.tsx` with:
- Retry: 1 attempt
- Refetch on window focus: Disabled
- Stale time: 5 minutes

## Cache Invalidation

React Query automatically invalidates and refetches data after mutations. For example:
- Creating a project invalidates the projects list
- Deleting a component invalidates the components list
- Updating a design system invalidates that specific design system

## Testing API Calls

Use the browser console to see all API interactions:

```
[API Request Interceptor] { method: 'GET', url: '/projects', ... }
[API Response Interceptor] { status: 200, data: { ... } }
```
