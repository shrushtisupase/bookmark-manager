import { ExternalLink, Folder, MoreVertical, Trash2, Edit, Copy, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useUpdateBookmarkMutation, useDeleteBookmarkMutation, useGetFoldersQuery } from "@/store/api";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { EditBookmarkDialog } from "@/components/EditBookmarkDialog";
import { getFaviconUrl } from "@/lib/favicon";

interface Bookmark {
  id: number;
  user_id: number;
  folder_id: number | null;
  url: string;
  title: string;
  favicon: string | null;
  description: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
  tags: Array<{ id: number; name: string }>;
}

interface BookmarkCardProps {
  bookmark: Bookmark;
  viewMode: "grid" | "list";
}

export function BookmarkCard({ bookmark, viewMode }: BookmarkCardProps) {
  const [updateBookmark] = useUpdateBookmarkMutation();
  const [deleteBookmark] = useDeleteBookmarkMutation();
  const { data: folders = [] } = useGetFoldersQuery();
  const { toast } = useToast();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleMoveToFolder = async (folderId: number | null | string) => {
    try {
      if (folderId === "favorites") {
        // Toggle favorite status
        await updateBookmark({
          id: bookmark.id,
          data: { is_favorite: !bookmark.is_favorite }
        }).unwrap();
        toast({
          title: bookmark.is_favorite ? "Removed from favorites" : "Added to favorites",
          description: bookmark.title
        });
      } else {
        await updateBookmark({
          id: bookmark.id,
          data: { folder_id: folderId as number | null }
        }).unwrap();
        toast({
          title: "Bookmark moved",
          description: folderId ? `Moved to ${folders.find(f => f.id === folderId)?.name}` : "Moved to root"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to move bookmark",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteBookmark(bookmark.id).unwrap();
      toast({
        title: "Bookmark deleted",
        description: bookmark.title
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete bookmark",
        variant: "destructive"
      });
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(bookmark.url);
    toast({
      title: "URL copied",
      description: "Bookmark URL copied to clipboard"
    });
  };

  return (
    <>
      <Card className={`glass hover-scale overflow-hidden transition-all hover:shadow-lg group ${
        viewMode === "grid" ? "h-full flex flex-col" : ""
      }`}>
        {viewMode === "grid" ? (
          <div className="p-4 space-y-3 flex-1 flex flex-col">
            {/* Header with favicon and actions */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                  <img 
                    src={bookmark.favicon || getFaviconUrl(bookmark.url)} 
                    alt="" 
                    className="w-6 h-6"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      // Show fallback icon if favicon fails to load
                      const parent = e.currentTarget.parentElement;
                      if (parent && !parent.querySelector('.fallback-icon')) {
                        const fallback = document.createElement('div');
                        fallback.className = 'fallback-icon';
                        fallback.innerHTML = '<svg class="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>';
                        parent.appendChild(fallback);
                      }
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{bookmark.title}</h3>
                  <a 
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-accent truncate block"
                  >
                    {new URL(bookmark.url).hostname}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Folder className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="glass">
                    <DropdownMenuItem onClick={() => handleMoveToFolder(null)}>
                      <Folder className="h-4 w-4 mr-2" />
                      Move to Root
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleMoveToFolder("favorites")}>
                      <Star className="h-4 w-4 mr-2" />
                      Move to Favorites
                    </DropdownMenuItem>
                    {folders.map((folder) => (
                      <DropdownMenuItem 
                        key={folder.id} 
                        onClick={() => handleMoveToFolder(folder.id)}
                      >
                        <Folder className="h-4 w-4 mr-2" />
                        Move to {folder.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="glass">
                    <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleCopyUrl}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy URL
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Description */}
            <div className="flex-1">
              {bookmark.description ? (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {bookmark.description}
                </p>
              ) : (
                <div className="h-5"></div>
              )}
            </div>

            {/* Tags */}
            {bookmark.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {bookmark.tags.map((tag) => (
                  <Badge 
                    key={tag.id} 
                    variant="secondary" 
                    className="text-xs px-2 py-0.5"
                  >
                    {tag.name}
                  </Badge>
                ))}
              </div>
            )}

            {/* Visit button - always visible, highlights on hover */}
            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 mr-2" />
                Visit
              </Button>
            </a>
          </div>
        ) : (
          <div className="p-4 flex items-center gap-4">
            {/* Favicon */}
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
              <img 
                src={bookmark.favicon || getFaviconUrl(bookmark.url)} 
                alt="" 
                className="w-6 h-6"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  // Show fallback icon if favicon fails to load
                  const parent = e.currentTarget.parentElement;
                  if (parent && !parent.querySelector('.fallback-icon')) {
                    const fallback = document.createElement('div');
                    fallback.className = 'fallback-icon';
                    fallback.innerHTML = '<svg class="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>';
                    parent.appendChild(fallback);
                  }
                }}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold truncate">{bookmark.title}</h3>
                {bookmark.tags.length > 0 && (
                  <div className="flex gap-1">
                    {bookmark.tags.slice(0, 2).map((tag) => (
                      <Badge 
                        key={tag.id} 
                        variant="secondary" 
                        className="text-xs px-1.5 py-0.5"
                      >
                        {tag.name}
                      </Badge>
                    ))}
                    {bookmark.tags.length > 2 && (
                      <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                        +{bookmark.tags.length - 2}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              <a 
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground hover:text-accent truncate block"
              >
                {new URL(bookmark.url).hostname}
              </a>
              {bookmark.description && (
                <p className="text-sm text-muted-foreground truncate mt-1">
                  {bookmark.description}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
              >
                <Button variant="outline" size="sm">
                  <ExternalLink className="h-3.5 w-3.5 mr-2" />
                  Visit
                </Button>
              </a>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Folder className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="glass">
                  <DropdownMenuItem onClick={() => handleMoveToFolder(null)}>
                    <Folder className="h-4 w-4 mr-2" />
                    Move to Root
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleMoveToFolder("favorites")}>
                    <Star className="h-4 w-4 mr-2" />
                    Move to Favorites
                  </DropdownMenuItem>
                  {folders.map((folder) => (
                    <DropdownMenuItem 
                      key={folder.id} 
                      onClick={() => handleMoveToFolder(folder.id)}
                    >
                      <Folder className="h-4 w-4 mr-2" />
                      Move to {folder.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="glass">
                  <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleCopyUrl}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy URL
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}
      </Card>

      <EditBookmarkDialog 
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        bookmark={bookmark}
      />
    </>
  );
}
