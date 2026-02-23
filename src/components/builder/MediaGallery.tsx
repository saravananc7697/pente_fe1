import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Image, Video, Upload, Check, Trash2, Loader2 } from "lucide-react";
import { useListMedia, useUploadMedia, useDeleteMedia } from "@/hooks/api";
import type { MediaItem } from "@/types/api-contract";

interface MediaGalleryProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  mediaType?: "image" | "video" | "all";
  projectId: string;
  sourceType: 'project' | 'component';
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  open,
  onClose,
  onSelect,
  mediaType = "all",
  projectId,
  sourceType,
}) => {
  const [uploading, setUploading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"images" | "videos">(
    mediaType === "video" ? "videos" : "images",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch media using React Query
  const {
    data: mediaResponse,
    isLoading: loading,
    refetch: loadMedia,
  } = useListMedia(
    projectId,
    sourceType,
    { mediaType: mediaType !== "all" ? mediaType : undefined },
    { enabled: open },
  );

  const media = mediaResponse?.success ? mediaResponse.data.media : [];

  // Upload media mutation
  const uploadMediaMutation = useUploadMedia({
    onSuccess: () => {
      toast.success("Media uploaded successfully");
      loadMedia();
    },
    onError: (error) => {
      console.error("Upload error:", error);
      toast.error("Failed to upload media");
    },
  });

  // Delete media mutation
  const deleteMediaMutation = useDeleteMedia({
    onSuccess: () => {
      toast.success("Media deleted successfully");
      setSelectedId(null);
    },
    onError: (error) => {
      console.error("Delete error:", error);
      toast.error("Failed to delete media");
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadMediaMutation.mutateAsync({
          file,
          metadata: {
            projectId,
            sourceType,
            description: file.name,
            altText: file.name,
          },
        });
      }
    } catch (error) {
      // Error already handled in mutation
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (selectedId === item._id) {
      setSelectedId(null);
    }
    deleteMediaMutation.mutate(item._id);
  };

  const handleSelect = () => {
    const selected = media.find((m) => m._id === selectedId);
    if (selected) {
      onSelect(selected.url);
      onClose();
    }
  };

  const filteredMedia = media.filter((item) => {
    if (mediaType === "all") {
      return activeTab === "images"
        ? item.type === "image"
        : item.type === "video";
    }
    return item.type === mediaType;
  });

  const acceptedTypes =
    mediaType === "video"
      ? "video/*"
      : mediaType === "image"
        ? "image/*"
        : "image/*,video/*";

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mediaType === "video" ? <Video size={20} /> : <Image size={20} />}
            Media Gallery
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Upload Section */}
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptedTypes}
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              variant="outline"
            >
              {uploading ? (
                <Loader2 size={16} className="mr-2 animate-spin" />
              ) : (
                <Upload size={16} className="mr-2" />
              )}
              {uploading ? "Uploading..." : "Upload New"}
            </Button>
            <span className="text-sm text-muted-foreground">
              Drag and drop or click to upload
            </span>
          </div>

          {/* Tabs for filtering */}
          {mediaType === "all" && (
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as "images" | "videos")}
              className="mt-4"
            >
              <TabsList>
                <TabsTrigger value="images" className="gap-1">
                  <Image size={14} />
                  Images
                </TabsTrigger>
                <TabsTrigger value="videos" className="gap-1">
                  <Video size={14} />
                  Videos
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}

          {/* Media Grid */}
          <div className="flex-1 overflow-auto mt-4">
            {loading ? (
              <div className="flex items-center justify-center h-48">
                <Loader2
                  className="animate-spin text-muted-foreground"
                  size={32}
                />
              </div>
            ) : filteredMedia.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <Image size={48} className="mb-2 opacity-50" />
                <p>No media found</p>
                <p className="text-sm">Upload some files to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {filteredMedia.map((item) => (
                  <div
                    key={item._id}
                    className={`relative group aspect-square rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                      selectedId === item._id
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedId(item._id)}
                  >
                    {item.type === "image" ? (
                      <img
                        src={item.url}
                        alt={item.originalName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={item.url}
                        className="w-full h-full object-cover"
                        muted
                      />
                    )}

                    {/* Selection indicator */}
                    {selectedId === item._id && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                        <Check size={14} className="text-primary-foreground" />
                      </div>
                    )}

                    {/* Hover overlay with delete */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item);
                        }}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>

                    {/* Video indicator */}
                    {item.type === "video" && (
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        <Video size={12} className="inline mr-1" />
                        Video
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer with actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSelect} disabled={!selectedId}>
            Select
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MediaGallery;
