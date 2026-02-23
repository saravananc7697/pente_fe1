
# Plan: Remove Authentication and Database Sync Logic

## ✅ COMPLETED

This plan has been implemented. All authentication logic and database API calls have been replaced with console.log placeholders.

## Overview
This plan removes all internal authentication logic (Sign In/Sign Out) and replaces all database API calls with `console.log()` placeholder statements. The frontend functionality will remain intact, allowing you to integrate your own OAuth authentication and backend services.

## Scope of Changes

### Part 1: Remove Authentication System

#### 1.1 Delete Sign In Page
- **File:** `src/pages/SignIn.tsx`
- **Action:** Delete this file entirely

#### 1.2 Update Routes
- **File:** `src/App.tsx`
- Remove import for `SignIn`
- Remove the `/signin` route

#### 1.3 Update Welcome Page
- **File:** `src/pages/Welcome.tsx`
- Remove "Sign In" button from header navigation
- Remove "Get Started" button from header navigation
- Keep internal navigation links ("Start Building", "View Projects")

#### 1.4 Remove Auth Dependencies from Pages
The following pages need auth-related code removed:

| Page | Changes |
|------|---------|
| `WebsiteDashboard.tsx` | Remove `useAuth` hook, auth redirects, `handleSignOut`, Sign Out button. Add static session display placeholder. |
| `ProjectsPage.tsx` | Remove `useAuth` hook, auth redirects, `handleSignOut`, Sign Out button. Add static session display placeholder. |
| `TemplatesPage.tsx` | Remove `useAuth` hook, auth redirects, `authLoading` spinner. |
| `ComponentsPage.tsx` | Remove `useAuth` hook, auth redirects, `authLoading` spinner. |
| `ComponentCreatePage.tsx` | Remove `useAuth` hook, auth redirects, `authLoading` spinner. |
| `ComponentBuilder.tsx` | Remove `useAuth` hook, auth redirects. |
| `AddPageModal.tsx` | Remove `useAuth` hook and user/session check in `handleSave`. |

---

### Part 2: Replace Database API Calls with Console.log Placeholders

All database operations will be replaced with `console.log()` statements to identify where API integrations are needed. The local state management and UI will continue to function.

#### 2.1 Pages with Database Calls

**`src/pages/WebsiteDashboard.tsx`**
- `fetchActiveProject()` - Replace with console.log and mock data
```typescript
// Before: const { data, error } = await apiClient.get('/projects')...
// After:
console.log('[API] fetchActiveProject: GET /projects?status=active');
// Return empty or mock data for UI
```

**`src/pages/ProjectsPage.tsx`**
- `fetchProjects()` - Console.log placeholder
- `handleToggleTemplate()` - Console.log placeholder
- `handleDeleteProject()` - Console.log placeholder

**`src/pages/TemplatesPage.tsx`**
- `handleConfirmCreate()` - Console.log for project and page creation

**`src/pages/ComponentsPage.tsx`**
- `fetchComponents()` - Console.log placeholder
- `handleDelete()` - Console.log placeholder

**`src/pages/BuilderEditor.tsx`**
- `loadProject()` - Console.log for project, design system, pages, and page structures
- `handleApplyDesignSystem()` - Console.log for design system save

#### 2.2 Contexts with Database Calls

**`src/context/EditorContext.tsx`**
- `loadSavedPages()` - Console.log placeholder
- `switchToPage()` - Console.log placeholder
- `saveCurrentPage()` - Console.log placeholder (auto-save logic)

**`src/context/ComponentBuilderContext.tsx`**
- `loadComponent()` - Console.log placeholder
- `saveComponent()` - Console.log placeholder
- `loadPresets()` - Console.log placeholder
- `saveAsPreset()` - Console.log placeholder

#### 2.3 Components with Database Calls

**`src/components/builder/AddPageModal.tsx`**
- `handleSave()` - Console.log for edge function call (`save-page`)

**`src/components/builder/EditPageModal.tsx`**
- `loadPageData()` - Console.log placeholder
- `handleSave()` - Console.log placeholder

**`src/components/builder/MediaGallery.tsx`**
- `loadMedia()` - Console.log placeholder
- `handleFileUpload()` - Console.log for storage upload
- `handleDelete()` - Console.log placeholder

**`src/components/builder/AIContentModal.tsx`**
- AI content data loading and saving - Console.log placeholders

**`src/hooks/useAIContent.ts`**
- `loadAIEnabledNodes()` - Console.log placeholder
- `handleToggleAI()` - Console.log placeholder

---

### Part 3: Static Session Display

Add static session information placeholders where needed:

```typescript
// Static session display for headers
<div className="flex flex-col text-xs text-muted-foreground mr-4 border-r pr-4">
  <span>Session: session-placeholder</span>
  <span>Email: user@example.com</span>
</div>
```

This will appear in:
- `WebsiteDashboard.tsx` header
- `ProjectsPage.tsx` header

---

## Console.log Format Convention

All console.log placeholders will follow this format for easy identification:

```typescript
console.log('[API] functionName: METHOD /endpoint', { payload });
```

Examples:
```typescript
console.log('[API] fetchProjects: GET /projects');
console.log('[API] createProject: POST /projects', { name, slug, status });
console.log('[API] deleteProject: DELETE /projects/:id', { id });
console.log('[API] uploadMedia: POST /storage/media', { fileName, fileType });
```

---

## Files Summary

### Files to Delete (1)
- `src/pages/SignIn.tsx`

### Files to Modify (17)

| File | Type of Changes |
|------|-----------------|
| `src/App.tsx` | Remove SignIn route |
| `src/pages/Welcome.tsx` | Remove auth buttons |
| `src/pages/WebsiteDashboard.tsx` | Remove auth, replace API calls |
| `src/pages/ProjectsPage.tsx` | Remove auth, replace API calls |
| `src/pages/TemplatesPage.tsx` | Remove auth, replace API calls |
| `src/pages/ComponentsPage.tsx` | Remove auth, replace API calls |
| `src/pages/ComponentCreatePage.tsx` | Remove auth |
| `src/pages/ComponentBuilder.tsx` | Remove auth |
| `src/pages/BuilderEditor.tsx` | Replace API calls |
| `src/context/EditorContext.tsx` | Replace API calls, keep hooks structure |
| `src/context/ComponentBuilderContext.tsx` | Replace API calls, keep hooks structure |
| `src/components/builder/AddPageModal.tsx` | Remove auth, replace API calls |
| `src/components/builder/EditPageModal.tsx` | Replace API calls |
| `src/components/builder/MediaGallery.tsx` | Replace API calls |
| `src/components/builder/AIContentModal.tsx` | Replace API calls |
| `src/hooks/useAIContent.ts` | Replace API calls |
| `src/hooks/useAuth.ts` | Keep file (skeleton for OAuth integration) |

---

## Integration Points for Your Backend

After implementation, you can integrate your backend by:

1. **Session Data:** Replace static placeholders with data from your OAuth provider
2. **API Endpoints:** Search for `console.log('[API]` to find all integration points
3. **User ID Mapping:** Update placeholder user IDs in any remaining operations

---

## Technical Notes

### What Will Still Work
- All UI components and interactions
- Node tree manipulation (add, delete, move, copy, paste)
- Undo/Redo functionality
- Preview mode
- Breakpoint switching
- Design system variable editing (in-memory)
- Local state management

### What Will Show Placeholders
- Projects list (empty or mock data)
- Components list (empty or mock data)
- Page loading (will use sample/default data)
- Save operations (will log but not persist)
- Media gallery (empty)

### Preserved Hooks
The `useAuth.ts` hook will be preserved as a skeleton for your OAuth integration. It currently returns:
- `user: null`
- `session: null`
- `loading: false`
- `isAuthenticated: false`
