// API contract definitions shared with the frontend. Generated from backend controllers, DTOs, and schemas.

export type StructuralNodeType =
  | "section"
  | "container"
  | "stack"
  | "grid"
  | "divider"
  | "spacer";

export type ContentNodeType = "text" | "heading" | "richText" | "list";

export type MediaNodeType = "image" | "video" | "audio" | "icon";

export type InteractiveNodeType = "button" | "link" | "toggle";

export type FormNodeType =
  | "form"
  | "input"
  | "textarea"
  | "select"
  | "checkbox"
  | "radio";

export type UtilityNodeType =
  | "portal"
  | "repeater"
  | "conditional"
  | "animation";

export type ExtraNodeType =
  | "navbar"
  | "accordion"
  | "carousel"
  | "hamburgerMenu";

export type NodeType =
  | StructuralNodeType
  | ContentNodeType
  | MediaNodeType
  | InteractiveNodeType
  | FormNodeType
  | UtilityNodeType
  | ExtraNodeType;

export interface Breakpoint {
  id: string;
  label: string;
  minWidth?: number;
  maxWidth?: number;
}

export interface LayoutProps {
  display?: "block" | "flex" | "grid" | "inline" | "inline-block" | "none";
  flexDirection?: "row" | "column" | "row-reverse" | "column-reverse";
  justifyContent?:
    | "flex-start"
    | "flex-end"
    | "center"
    | "space-between"
    | "space-around"
    | "space-evenly";
  alignItems?: "flex-start" | "flex-end" | "center" | "stretch" | "baseline";
  gap?: string;
  padding?: string;
  margin?: string;
  width?: string;
  height?: string;
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  gridColumn?: string;
  gridRow?: string;
  position?: "static" | "relative" | "absolute" | "fixed" | "sticky";
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  zIndex?: number;
  overflow?: "visible" | "hidden" | "scroll" | "auto";
}

export interface StyleProps {
  backgroundColor?: string;
  color?: string;
  fontSize?: string;
  fontWeight?: string | number;
  fontFamily?: string;
  textAlign?: "left" | "center" | "right" | "justify";
  lineHeight?: string;
  letterSpacing?: string;
  textDecoration?: string;
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
  borderRadius?: string;
  border?: string;
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
  boxShadow?: string;
  opacity?: number;
  cursor?: string;
  transition?: string;
  transform?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  maxWidth?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  overflow?: "visible" | "hidden" | "scroll" | "auto";
  animation?: string;
  animationName?: string;
  animationDuration?: string;
  animationTimingFunction?: string;
  animationIterationCount?: string;
  animationDirection?: string;
  animationDelay?: string;
  animationFillMode?: string;
}

export interface ContentProps {
  text?: string;
  html?: string;
  src?: string;
  alt?: string;
  href?: string;
  target?: "_self" | "_blank";
  placeholder?: string;
  label?: string;
  value?: string;
  type?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  dataSource?: string;
  itemTemplate?: LayerNode;
  hamburgerIcon?: "menu" | "hamburger" | "dots" | "grid";
  hamburgerAnimation?: "none" | "rotate" | "morph" | "squeeze";
  sidebarPosition?: "left" | "right";
  sidebarWidth?: string;
  sidebarAnimation?: "slide" | "fade" | "push" | "reveal";
  overlayOpacity?: number;
}

export interface EventProps {
  onClick?: string;
  onHover?: string;
  onSubmit?: string;
  onChange?: string;
}

export interface VisibilityProps {
  visible?: boolean;
  condition?: string;
  breakpoints?: Breakpoint[];
}

export interface ResponsiveOverrides {
  tablet?: Partial<LayoutProps & StyleProps>;
  mobile?: Partial<LayoutProps & StyleProps>;
}

export interface MetaProps {
  name?: string;
  description?: string;
  tags?: string[];
  locked?: boolean;
  hidden?: boolean;
}

export interface KeyframeStep {
  [property: string]: string;
}

export interface KeyframeDefinition {
  [percentage: string]: KeyframeStep;
}

export type AnimationLibrary = "gsap" | "aos" | "motion";

export type AnimationType =
  | "text"
  | "scroll"
  | "hover"
  | "load"
  | "click"
  | "inView";

export interface LibraryAnimation {
  library: AnimationLibrary;
  type: AnimationType;
  presetId: string;
  options?: Record<string, unknown>;
  breakpoints?: Breakpoint[];
}

export interface LayerNode {
  id: string;
  nodeType: NodeType;
  children?: LayerNode[];
  layout?: LayoutProps;
  style?: StyleProps;
  content?: ContentProps;
  events?: EventProps;
  visibility?: VisibilityProps;
  responsive?: ResponsiveOverrides;
  meta?: MetaProps;
  keyframes?: Record<string, KeyframeDefinition>;
  className?: string;
  animations?: LibraryAnimation[];
}

export interface DesignSystemVariables {
  colors: DSColors;
  typography: DSTypography;
  spacing: DSSpacing;
}

export interface DSColors {
  "--background": string;
  "--foreground": string;
  "--primary": string;
  "--primary-foreground": string;
  "--secondary": string;
  "--secondary-foreground": string;
  "--muted": string;
  "--muted-foreground": string;
  "--accent": string;
  "--accent-foreground": string;
  "--destructive": string;
  "--destructive-foreground": string;
  "--success": string;
  "--success-foreground": string;
  "--card": string;
  "--card-foreground": string;
  "--border": string;
  "--input": string;
  "--ring": string;
}

export interface DSTypography {
  "--font-sans": string;
  "--font-mono": string;
  "--font-heading": string;
  "--font-body": string;
  "--font-size-base": string;
  "--font-size-sm": string;
  "--font-size-lg": string;
  "--font-size-xl": string;
  "--font-size-2xl": string;
}

export interface DSSpacing {
  "--radius": string;
  "--spacing-xs": string;
  "--spacing-sm": string;
  "--spacing-md": string;
  "--spacing-lg": string;
  "--spacing-xl": string;
  "--spacing-2xl": string;
}

export const DEFAULT_DESIGN_SYSTEM: DesignSystemVariables = {
  colors: {
    "--background": "0 0% 100%",
    "--foreground": "222 47% 11%",
    "--primary": "221 83% 53%",
    "--primary-foreground": "210 40% 98%",
    "--secondary": "210 40% 96%",
    "--secondary-foreground": "222 47% 11%",
    "--muted": "210 40% 96%",
    "--muted-foreground": "215 16% 47%",
    "--accent": "210 40% 96%",
    "--accent-foreground": "222 47% 11%",
    "--destructive": "0 84% 60%",
    "--destructive-foreground": "210 40% 98%",
    "--success": "142 76% 36%",
    "--success-foreground": "355 100% 97%",
    "--card": "0 0% 100%",
    "--card-foreground": "222 47% 11%",
    "--border": "214 32% 91%",
    "--input": "214 32% 91%",
    "--ring": "221 83% 53%",
  },
  typography: {
    "--font-sans": "Inter, sans-serif",
    "--font-mono": "JetBrains Mono, monospace",
    "--font-heading": "Inter, sans-serif",
    "--font-body": "Inter, sans-serif",
    "--font-size-base": "1rem",
    "--font-size-sm": "0.875rem",
    "--font-size-lg": "1.125rem",
    "--font-size-xl": "1.25rem",
    "--font-size-2xl": "1.5rem",
  },
  spacing: {
    "--radius": "0.5rem",
    "--spacing-xs": "0.25rem",
    "--spacing-sm": "0.5rem",
    "--spacing-md": "1rem",
    "--spacing-lg": "1.5rem",
    "--spacing-xl": "2rem",
    "--spacing-2xl": "3rem",
  },
};

export type EmptyObject = Record<string, never>;

export interface ApiErrorPayload {
  code?: string;
  type?: string;
  details?: unknown;
  field?: string;
  message?: string;
  statusCode?: number;
  [key: string]: unknown;
}

export type ApiSuccessResponse<TData> = {
  success: true;
  message: string;
  data: TData;
  error: EmptyObject;
};

export type ApiErrorResponse<TError extends ApiErrorPayload = ApiErrorPayload> =
  {
    success: false;
    message: string;
    data: EmptyObject;
    error: TError;
  };

export type ApiResponse<
  TData,
  TError extends ApiErrorPayload = ApiErrorPayload,
> = ApiSuccessResponse<TData> | ApiErrorResponse<TError>;

// Shared entity types -------------------------------------------------------

export interface ComponentCategory {
  _id: string;
  id?: string;
  name: string;
  identifier: string;
  isActive: boolean;
  description?: string;
  displayOrder: number;
  icon?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  componentCount?: number;
}

export type ComponentTypeValue = "layout" | "component";

export type ComponentStatusValue = "draft" | "published" | "archived";

export interface ComponentEntity {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  type: ComponentTypeValue;
  categoryId: string;
  category?: string;
  description?: string;
  tags: string[];
  root_node: LayerNode;
  thumbnail?: string;
  updatedBy: string;
  createdBy?: string;
  status: ComponentStatusValue;
  version: number;
  slugHistory?: string[];
  publishedAt?: string | null;
  usageCount: number;
  metadata?: Record<string, unknown>;
  isTemplate: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DesignSystemTypeValue = "project" | "preset";

export type DesignSystemStatusValue = "active" | "inactive" | "archived";

export interface DesignSystemEntity {
  _id: string;
  id?: string;
  name: string;
  identifier: string;
  variables: DesignSystemVariables;
  type: DesignSystemTypeValue;
  projectId?: string | null;
  description?: string;
  status: DesignSystemStatusValue;
  version: number;
  updatedBy: string;
  createdBy?: string;
  tags: string[];
  metadata?: Record<string, unknown>;
  isDefault: boolean;
  parentId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type MediaTypeValue = "image" | "video" | "audio";

export type MediaStatusValue = "uploading" | "processing" | "ready" | "failed";

export interface ImageMetadata {
  width?: number;
  height?: number;
  aspectRatio?: string;
  format?: string;
  thumbnailUrl?: string;
}

export interface VideoMetadata {
  duration?: number;
  width?: number;
  height?: number;
  aspectRatio?: string;
  format?: string;
  codec?: string;
  bitrate?: number;
  thumbnailUrl?: string;
  previewUrl?: string;
}

export interface AudioMetadata {
  duration?: number;
  format?: string;
  codec?: string;
  bitrate?: number;
  sampleRate?: number;
  channels?: number;
}

export type MediaMetadata =
  | ImageMetadata
  | VideoMetadata
  | AudioMetadata
  | Record<string, unknown>;

export interface MediaItem {
  _id: string;
  id?: string;
  type: MediaTypeValue;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  path?: string;
  status: MediaStatusValue;
  projectId?: string | null;
  description?: string;
  altText?: string;
  tags: string[];
  metadata: MediaMetadata;
  uploadedBy: string;
  isPublic: boolean;
  isDeleted: boolean;
  deletedAt?: string;
  deletedBy?: string;
  downloadCount: number;
  folder?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatusValue =
  | "draft"
  | "published"
  | "archived"
  | "maintenance";

export type ProjectPluginValue =
  | "gsap"
  | "aos"
  | "motion"
  | "cloudflare_analytics"
  | "google_analytics"
  | "adobe_analytics";

export interface ProjectBreakpoints {
  mobile: number;
  tablet: number;
  desktop: number;
}

export interface ProjectSettings {
  breakpoints?: ProjectBreakpoints;
  [key: string]: unknown;
}

export interface ProjectEntity {
  _id: string;
  id?: string;
  name: string;
  identifier: string;
  description?: string;
  status: ProjectStatusValue;
  tenantId: string | null;
  siteId: string | null;
  tags: string[];
  enabledPlugins: ProjectPluginValue[];
  thumbnail?: string;
  favicon?: string;
  publishedAt?: string;
  lastEditedAt?: string;
  viewCount: number;
  isArchived: boolean;
  isTemplate: boolean;
  templateId?: string;
  settings: ProjectSettings;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export type PageStatusValue = "draft" | "published" | "archived";

export type PageTypeValue =
  | "standard"
  | "home"
  | "blog"
  | "blog_post"
  | "product"
  | "custom";

export interface PageAnalytics {
  bounceRate?: number;
  avgTimeOnPage?: number;
  uniqueVisitors?: number;
  totalVisits?: number;
  [key: string]: unknown;
}

export interface PageEntity {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  status: PageStatusValue;
  pageType: PageTypeValue;
  projectId: string;
  createdBy: string;
  lastEditedBy?: string;
  description?: string;
  rootNode: LayerNode;
  styleSheet: string;
  seo: Record<string, unknown>;
  parentPageId?: string | null;
  order: number;
  tags: string[];
  thumbnail?: string;
  publishedAt?: string;
  lastEditedAt?: string;
  isArchived: boolean;
  currentVersion: number;
  redirectUrl?: string;
  redirectType?: 301 | 302 | 307 | 308;
  metadata: Record<string, unknown>;
  analytics: PageAnalytics;
  createdAt: string;
  updatedAt: string;
}

export interface PageVersionEntity {
  _id: string;
  id?: string;
  pageId: string;
  projectId: string;
  versionNumber: number;
  rootNode: LayerNode;
  styleSheet: string;
  createdBy: string;
  comment?: string;
  snapshot?: string;
  isRestored: boolean;
  restoredAt?: string;
  restoredBy?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMetadata {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Health check --------------------------------------------------------------

export interface HealthCheckRequest {
  method: "GET";
  path: "/healthCheck";
}

export type HealthCheckSuccessResponse = ApiSuccessResponse<string>;

export type HealthCheckErrorResponse = ApiErrorResponse;

export type HealthCheckResponse =
  | HealthCheckSuccessResponse
  | HealthCheckErrorResponse;

// Category module -----------------------------------------------------------

export type CategoryErrorCode =
  | "CONFLICT"
  | "INVALID_REQUEST"
  | "CATEGORY_NOT_FOUND"
  | "NOT_FOUND"
  | "BAD_REQUEST"
  | "INTERNAL_ERROR";

export interface CategoryErrorPayload extends ApiErrorPayload {
  code: CategoryErrorCode;
  details?: unknown;
}

export interface CreateCategoryRequestBody {
  name: string;
  identifier: string;
  description?: string;
  isActive?: boolean;
  displayOrder?: number;
  icon?: string;
  metadata?: Record<string, unknown>;
}

export interface CreateCategoryRequest {
  body: CreateCategoryRequestBody;
}

export type CreateCategorySuccessResponse = ApiSuccessResponse<{
  category: ComponentCategory;
}>;

export type CreateCategoryErrorResponse =
  ApiErrorResponse<CategoryErrorPayload>;

export type CreateCategoryResponse =
  | CreateCategorySuccessResponse
  | CreateCategoryErrorResponse;

export interface ListCategoriesRequestQuery {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface ListCategoriesRequest {
  query?: ListCategoriesRequestQuery;
}

export interface CategoryListData {
  items: ComponentCategory[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export type ListCategoriesSuccessResponse =
  ApiSuccessResponse<CategoryListData>;

export type ListCategoriesErrorResponse =
  ApiErrorResponse<CategoryErrorPayload>;

export type ListCategoriesResponse =
  | ListCategoriesSuccessResponse
  | ListCategoriesErrorResponse;

export interface GetCategoryByIdRequestParams {
  id: string;
}

export interface GetCategoryByIdRequest {
  params: GetCategoryByIdRequestParams;
}

export type GetCategoryByIdSuccessResponse = ApiSuccessResponse<{
  category: ComponentCategory;
}>;

export type GetCategoryByIdErrorResponse =
  ApiErrorResponse<CategoryErrorPayload>;

export type GetCategoryByIdResponse =
  | GetCategoryByIdSuccessResponse
  | GetCategoryByIdErrorResponse;

export interface UpdateCategoryRequestBody {
  name?: string;
  identifier?: string;
  description?: string;
  isActive?: boolean;
  displayOrder?: number;
  icon?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateCategoryRequestParams {
  id: string;
}

export interface UpdateCategoryRequest {
  params: UpdateCategoryRequestParams;
  body: UpdateCategoryRequestBody;
}

export type UpdateCategorySuccessResponse = ApiSuccessResponse<{
  category: ComponentCategory;
}>;

export type UpdateCategoryErrorResponse =
  ApiErrorResponse<CategoryErrorPayload>;

export type UpdateCategoryResponse =
  | UpdateCategorySuccessResponse
  | UpdateCategoryErrorResponse;

export interface RemoveCategoryRequestParams {
  id: string;
}

export interface RemoveCategoryRequest {
  params: RemoveCategoryRequestParams;
}

export type RemoveCategorySuccessResponse = ApiSuccessResponse<{
  category: ComponentCategory;
}>;

export type RemoveCategoryErrorResponse =
  ApiErrorResponse<CategoryErrorPayload>;

export type RemoveCategoryResponse =
  | RemoveCategorySuccessResponse
  | RemoveCategoryErrorResponse;

// Components module ---------------------------------------------------------

export type ComponentErrorCode =
  | "DUPLICATE_COMPONENT"
  | "CATEGORY_NOT_FOUND"
  | "COMPONENT_NOT_FOUND"
  | "INVALID_REQUEST"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL_ERROR"
  | "BAD_REQUEST";

export interface ComponentErrorPayload extends ApiErrorPayload {
  code: ComponentErrorCode;
  details?: unknown;
}

export interface ListComponentsRequestQuery {
  q?: string;
  category?: string;
  type?: ComponentTypeValue;
  page?: number;
  limit?: number;
  sortField?: "name" | "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
}

export interface ListComponentsRequest {
  query?: ListComponentsRequestQuery;
}

export interface ComponentListData {
  items: ComponentEntity[];
  total: number;
  page: number;
  limit: number;
  pages: number;
  hasMore: boolean;
}

export type ListComponentsSuccessResponse =
  ApiSuccessResponse<ComponentListData>;

export type ListComponentsErrorResponse =
  ApiErrorResponse<ComponentErrorPayload>;

export type ListComponentsResponse =
  | ListComponentsSuccessResponse
  | ListComponentsErrorResponse;

export interface CreateComponentRequestBody {
  name: string;
  type: ComponentTypeValue;
  categoryId: string;
}

export interface CreateComponentRequest {
  body: CreateComponentRequestBody;
}

export type CreateComponentSuccessResponse = ApiSuccessResponse<{
  component: ComponentEntity;
}>;

export type CreateComponentErrorResponse =
  ApiErrorResponse<ComponentErrorPayload>;

export type CreateComponentResponse =
  | CreateComponentSuccessResponse
  | CreateComponentErrorResponse;

export interface UpdateComponentNodeRequestParams {
  componentId: string;
}

export interface UpdateComponentNodeRequestBody {
  nodeData: LayerNode;
}

export interface UpdateComponentNodeRequest {
  params: UpdateComponentNodeRequestParams;
  body: UpdateComponentNodeRequestBody;
}

export type UpdateComponentNodeSuccessResponse = ApiSuccessResponse<{
  component: ComponentEntity;
}>;

export type UpdateComponentNodeErrorResponse =
  ApiErrorResponse<ComponentErrorPayload>;

export type UpdateComponentNodeResponse =
  | UpdateComponentNodeSuccessResponse
  | UpdateComponentNodeErrorResponse;

export interface UpdateComponentRequestParams {
  componentId: string;
}

export interface UpdateComponentRequestBody {
  name?: string;
  categoryId?: string;
  description?: string;
  tags?: string[];
  thumbnail?: string;
  status?: ComponentStatusValue;
}

export interface UpdateComponentRequest {
  params: UpdateComponentRequestParams;
  body: UpdateComponentRequestBody;
}

export type UpdateComponentSuccessResponse = ApiSuccessResponse<{
  component: ComponentEntity;
}>;

export type UpdateComponentErrorResponse =
  ApiErrorResponse<ComponentErrorPayload>;

export type UpdateComponentResponse =
  | UpdateComponentSuccessResponse
  | UpdateComponentErrorResponse;

export interface GetComponentByIdRequestParams {
  componentId: string;
}

export interface GetComponentByIdRequest {
  params: GetComponentByIdRequestParams;
}

export type GetComponentByIdSuccessResponse = ApiSuccessResponse<{
  component: ComponentEntity;
}>;

export type GetComponentByIdErrorResponse =
  ApiErrorResponse<ComponentErrorPayload>;

export type GetComponentByIdResponse =
  | GetComponentByIdSuccessResponse
  | GetComponentByIdErrorResponse;

// Design system module ------------------------------------------------------

export type DesignSystemErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CAST_ERROR"
  | "INTERNAL_ERROR";

export interface DesignSystemErrorPayload extends ApiErrorPayload {
  code: DesignSystemErrorCode;
  details?: unknown;
}

export interface GetDesignSystemPresetsRequest {
  path: "/designsystem/presets";
  method: "GET";
}

export interface DesignSystemListData {
  items: DesignSystemEntity[];
  total: number;
}

export type GetDesignSystemPresetsSuccessResponse =
  ApiSuccessResponse<DesignSystemListData>;

export type GetDesignSystemPresetsErrorResponse =
  ApiErrorResponse<DesignSystemErrorPayload>;

export type GetDesignSystemPresetsResponse =
  | GetDesignSystemPresetsSuccessResponse
  | GetDesignSystemPresetsErrorResponse;

export interface UpdateDesignSystemRequestParams {
  projectId: string;
}

export interface UpdateDesignSystemRequestBody {
  variables?: Partial<DesignSystemVariables>;
  description?: string;
  status?: DesignSystemStatusValue;
  tags?: string[];
  isDefault?: boolean;
  metadata?: Record<string, unknown>;
}

export interface UpdateDesignSystemRequest {
  params: UpdateDesignSystemRequestParams;
  body: UpdateDesignSystemRequestBody;
}

export type UpdateDesignSystemSuccessResponse = ApiSuccessResponse<{
  designSystem: DesignSystemEntity;
}>;

export type UpdateDesignSystemErrorResponse =
  ApiErrorResponse<DesignSystemErrorPayload>;

export type UpdateDesignSystemResponse =
  | UpdateDesignSystemSuccessResponse
  | UpdateDesignSystemErrorResponse;

// Media module --------------------------------------------------------------

export type MediaErrorType =
  | "ValidationError"
  | "UploadError"
  | "NotFoundError"
  | "UnknownError";

export interface MediaErrorPayload extends ApiErrorPayload {
  type?: MediaErrorType;
  supportedTypes?: Record<string, string>;
  maxSize?: string;
  fileSize?: string;
  details?: Record<string, unknown>;
}

export interface ListMediaRequestParams {
  projectId: string;
}

export interface ListMediaRequestQuery {
  page?: number;
  limit?: number;
  mediaType?: MediaTypeValue;
  sourceType: "project" | "component";
}

export interface ListMediaRequest {
  params: ListMediaRequestParams;
  query?: ListMediaRequestQuery;
}

export interface MediaListData {
  media: MediaItem[];
  pagination: PaginationMetadata;
}

export type ListMediaSuccessResponse = ApiSuccessResponse<MediaListData>;

export type ListMediaErrorResponse = ApiErrorResponse<MediaErrorPayload>;

export type ListMediaResponse =
  | ListMediaSuccessResponse
  | ListMediaErrorResponse;

export interface UploadMediaRequestBody {
  projectId?: string;
  sourceType?: "project" | "component";
  description?: string;
  altText?: string;
  tags?: string[];
  folder?: string;
  isPublic?: boolean;
}

export interface UploadMediaFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  key: string;
  location: string;
  bucket: string;
  etag: string;
  contentType?: string;
  acl?: string;
  metadata?: Record<string, unknown>;
}

export interface UploadMediaRequest {
  body: UploadMediaRequestBody;
  file: UploadMediaFile;
}

export type UploadMediaSuccessResponse = ApiSuccessResponse<{
  media: MediaItem;
}>;

export type UploadMediaErrorResponse = ApiErrorResponse<MediaErrorPayload>;

export type UploadMediaResponse =
  | UploadMediaSuccessResponse
  | UploadMediaErrorResponse;

// Projects module -----------------------------------------------------------

export type ProjectsErrorType =
  | "ValidationError"
  | "DuplicateKeyError"
  | "NotFoundError"
  | "CastError"
  | "UnknownError";

export interface ProjectsErrorPayload extends ApiErrorPayload {
  type?: ProjectsErrorType;
  field?: string;
  details?: unknown;
}

export interface ListProjectsRequestQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface ListProjectsRequest {
  query?: ListProjectsRequestQuery;
}

export interface ProjectsListData {
  projects: ProjectEntity[];
  pagination: PaginationMetadata;
}

export type ListProjectsSuccessResponse = ApiSuccessResponse<ProjectsListData>;

export type ListProjectsErrorResponse = ApiErrorResponse<ProjectsErrorPayload>;

export type ListProjectsResponse =
  | ListProjectsSuccessResponse
  | ListProjectsErrorResponse;

export interface GetProjectByIdRequestParams {
  projectId: string;
}

export interface GetProjectByIdRequest {
  params: GetProjectByIdRequestParams;
}

export type GetProjectByIdSuccessResponse = ApiSuccessResponse<{
  project: ProjectEntity;
}>;

export type GetProjectByIdErrorResponse =
  ApiErrorResponse<ProjectsErrorPayload>;

export type GetProjectByIdResponse =
  | GetProjectByIdSuccessResponse
  | GetProjectByIdErrorResponse;

export interface GetProjectPagesRequestParams {
  projectId: string;
}

export interface GetProjectPagesRequestQuery {
  includePageData?: boolean;
}

export interface GetProjectPagesRequest {
  params: GetProjectPagesRequestParams;
  query?: GetProjectPagesRequestQuery;
}

export type GetProjectPagesSuccessResponse = ApiSuccessResponse<{
  pages: PageEntity[];
}>;

export type GetProjectPagesErrorResponse =
  ApiErrorResponse<ProjectsErrorPayload>;

export type GetProjectPagesResponse =
  | GetProjectPagesSuccessResponse
  | GetProjectPagesErrorResponse;

export interface CreateProjectRequestBody {
  name: string;
  templateId?: string;
}

export interface CreateProjectRequest {
  body: CreateProjectRequestBody;
}

export type CreateProjectSuccessResponse = ApiSuccessResponse<{
  project: ProjectEntity;
  designSystem: DesignSystemEntity;
  homePage: PageEntity;
}>;

export type CreateProjectErrorResponse = ApiErrorResponse<ProjectsErrorPayload>;

export type CreateProjectResponse =
  | CreateProjectSuccessResponse
  | CreateProjectErrorResponse;

export interface CreatePageRequestParams {
  projectId: string;
}

export interface CreatePageRequestBody {
  title: string;
  slug: string;
}

export interface CreatePageRequest {
  params: CreatePageRequestParams;
  body: CreatePageRequestBody;
}

export type CreatePageSuccessResponse = ApiSuccessResponse<{
  page: PageEntity;
}>;

export type CreatePageErrorResponse = ApiErrorResponse<ProjectsErrorPayload>;

export type CreatePageResponse =
  | CreatePageSuccessResponse
  | CreatePageErrorResponse;

export interface UpdatePageRequestParams {
  projectId: string;
  pageId: string;
}

export interface UpdatePageRequestBody {
  title?: string;
  description?: string;
  slug?: string;
}

export interface UpdatePageRequest {
  params: UpdatePageRequestParams;
  body: UpdatePageRequestBody;
}

export type UpdatePageSuccessResponse = ApiSuccessResponse<{
  page: PageEntity;
}>;

export type UpdatePageErrorResponse = ApiErrorResponse<ProjectsErrorPayload>;

export type UpdatePageResponse =
  | UpdatePageSuccessResponse
  | UpdatePageErrorResponse;

export interface UpdateBreakpointsRequestParams {
  projectId: string;
}

export interface UpdateBreakpointsRequestBody {
  breakpoints: Partial<ProjectBreakpoints>;
}

export interface UpdateBreakpointsRequest {
  params: UpdateBreakpointsRequestParams;
  body: UpdateBreakpointsRequestBody;
}

export type UpdateBreakpointsSuccessResponse = ApiSuccessResponse<{
  project: ProjectEntity;
}>;

export type UpdateBreakpointsErrorResponse =
  ApiErrorResponse<ProjectsErrorPayload>;

export type UpdateBreakpointsResponse =
  | UpdateBreakpointsSuccessResponse
  | UpdateBreakpointsErrorResponse;

export interface SavePageNodeRequestParams {
  projectId: string;
  pageId: string;
}

export interface SavePageNodeRequestBody {
  nodeData: LayerNode;
  styleSheet?: string;
  versionComment?: string;
}

export interface SavePageNodeRequest {
  params: SavePageNodeRequestParams;
  body: SavePageNodeRequestBody;
}

export type SavePageNodeSuccessResponse = ApiSuccessResponse<{
  page: PageEntity;
  version: PageVersionEntity;
}>;

export type SavePageNodeErrorResponse = ApiErrorResponse<ProjectsErrorPayload>;

export type SavePageNodeResponse =
  | SavePageNodeSuccessResponse
  | SavePageNodeErrorResponse;

export interface UpdatePluginsRequestParams {
  projectId: string;
}

export interface UpdatePluginsRequestBody {
  enabledPlugins: ProjectPluginValue[];
}

export interface UpdatePluginsRequest {
  params: UpdatePluginsRequestParams;
  body: UpdatePluginsRequestBody;
}

export type UpdatePluginsSuccessResponse = ApiSuccessResponse<{
  project: ProjectEntity;
}>;

export type UpdatePluginsErrorResponse = ApiErrorResponse<ProjectsErrorPayload>;

export type UpdatePluginsResponse =
  | UpdatePluginsSuccessResponse
  | UpdatePluginsErrorResponse;

export interface ToggleProjectTemplateRequestParams {
  projectId: string;
}

export interface ToggleProjectTemplateRequestBody {
  switchToTemplate: boolean;
}

export interface ToggleProjectTemplateRequest {
  params: ToggleProjectTemplateRequestParams;
  body: ToggleProjectTemplateRequestBody;
}

export type ToggleProjectTemplateSuccessResponse = ApiSuccessResponse<{
  project: ProjectEntity;
}>;

export type ToggleProjectTemplateErrorResponse =
  ApiErrorResponse<ProjectsErrorPayload>;

export type ToggleProjectTemplateResponse =
  | ToggleProjectTemplateSuccessResponse
  | ToggleProjectTemplateErrorResponse;
