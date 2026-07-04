import { BookmarkCard } from "@/components/BookmarkCard";
import { useGetBookmarksQuery, useSearchBookmarksQuery, useGetFoldersQuery } from "@/store/api";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { getGreeting, getMotivationalMessage, getTimeBasedMessage } from "@/lib/greetings";

interface BookmarkGridProps {
  selectedFolder: string;
  searchQuery: string;
  viewMode: "grid" | "list";
}

export function BookmarkGrid({ selectedFolder, searchQuery, viewMode }: BookmarkGridProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: folders = [] } = useGetFoldersQuery();
  
  // Determine if we should use search or regular bookmarks query
  const shouldSearch = searchQuery.trim().length > 0;
  
  // Get folder ID from selectedFolder (handle special cases)
  const folderId = useMemo(() => {
    if (selectedFolder === "all" || selectedFolder === "favorites" || selectedFolder === "recent") {
      return undefined;
    }
    return parseInt(selectedFolder) || undefined;
  }, [selectedFolder]);

  // Use search query if there's a search term, otherwise use regular bookmarks
  const { data: searchResults, isLoading: isSearchLoading } = useSearchBookmarksQuery(
    shouldSearch ? { q: searchQuery, folderId } : { q: "" },
    { skip: !shouldSearch }
  );

  const { data: bookmarks, isLoading: isBookmarksLoading } = useGetBookmarksQuery(
    { folderId },
    { skip: shouldSearch }
  );

  const isLoading = shouldSearch ? isSearchLoading : isBookmarksLoading;
  const displayBookmarks = shouldSearch ? searchResults : bookmarks;

  // Filter bookmarks based on special folder types and actual folders
  const filteredBookmarks = useMemo(() => {
    if (!displayBookmarks) return [];
    
    switch (selectedFolder) {
      case "favorites":
        return displayBookmarks.filter(bookmark => bookmark.is_favorite);
      case "recent":
        // Sort by created_at and take recent ones
        return [...displayBookmarks]
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 20);
      case "all":
        return displayBookmarks;
      default:
        // Handle actual folder IDs
        const folderId = parseInt(selectedFolder);
        if (!isNaN(folderId)) {
          return displayBookmarks.filter(bookmark => bookmark.folder_id === folderId);
        }
        return displayBookmarks;
    }
  }, [displayBookmarks, selectedFolder]);

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Loading...</h1>
          <p className="text-muted-foreground">Fetching your bookmarks</p>
        </div>
        <div className={viewMode === "grid" 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          : "space-y-4"
        }>
          {Array.from({ length: viewMode === "grid" ? 8 : 6 }).map((_, index) => (
            <div 
              key={index} 
              className={`bg-muted/20 rounded-lg animate-pulse ${
                viewMode === "grid" ? "h-48" : "h-16"
              }`} 
            />
          ))}
        </div>
      </div>
    );
  }

  // Get dynamic greeting and message
  const greeting = user ? getGreeting(user.name) : "Welcome back!";
  const motivationalMessage = getMotivationalMessage();
  const timeBasedMessage = getTimeBasedMessage();

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        {selectedFolder === "all" && !shouldSearch ? (
          <>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {greeting}
            </h1>
            <p className="text-muted-foreground mb-1">
              {motivationalMessage}
            </p>
            <p className="text-sm text-muted-foreground">
              {timeBasedMessage}
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {selectedFolder === "all" && "All Bookmarks"}
              {selectedFolder === "favorites" && "Favorites"}
              {selectedFolder === "recent" && "Recently Added"}
              {(() => {
                const folderId = parseInt(selectedFolder);
                if (!isNaN(folderId)) {
                  const folder = folders.find(f => f.id === folderId);
                  return folder ? folder.name : "Bookmarks";
                }
                return "Bookmarks";
              })()}
            </h1>
            <p className="text-muted-foreground">
              {filteredBookmarks.length} bookmark{filteredBookmarks.length !== 1 ? "s" : ""}
              {selectedFolder !== "all" && (
                <span className="ml-2 text-xs bg-muted/50 px-2 py-1 rounded-full">
                  {selectedFolder === "favorites" ? "⭐ Favorites" : 
                   selectedFolder === "recent" ? "🕒 Recent" : 
                   `📁 ${folders.find(f => f.id === parseInt(selectedFolder))?.name || "Folder"}`}
                </span>
              )}
            </p>
          </>
        )}
      </div>

      {filteredBookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-muted/20 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </div>
          <p className="text-muted-foreground text-lg mb-2">
            {shouldSearch ? "No bookmarks found" : user ? `Hi ${user.name.split(' ')[0]}! No bookmarks yet` : "No bookmarks found"}
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            {shouldSearch ? "Try adjusting your search terms" : "Let's start building your bookmark collection!"}
          </p>
          {!shouldSearch && (
            <Button 
              onClick={() => {
                // Trigger add bookmark dialog - we'll need to pass this as a prop
                const event = new CustomEvent('openAddBookmark');
                window.dispatchEvent(event);
              }}
              style={{ background: 'var(--gradient-primary)' }}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Your First Bookmark
            </Button>
          )}
        </div>
      ) : (
        <div className={viewMode === "grid" 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          : "space-y-4"
        }>
          {filteredBookmarks.map((bookmark, index) => (
            <div
              key={bookmark.id}
              className="animate-scale-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <BookmarkCard bookmark={bookmark} viewMode={viewMode} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
