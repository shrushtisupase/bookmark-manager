import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Header } from "@/components/Header";
import { BookmarkGrid } from "@/components/BookmarkGrid";
import { AddBookmarkDialog } from "@/components/AddBookmarkDialog";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { folderId } = useParams<{ folderId?: string }>();
  const navigate = useNavigate();
  const [selectedFolder, setSelectedFolder] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Update selected folder based on URL parameter
  useEffect(() => {
    if (folderId) {
      setSelectedFolder(folderId);
    } else {
      setSelectedFolder("all");
    }
  }, [folderId]);

  useEffect(() => {
    const handleOpenAddBookmark = () => {
      setIsAddDialogOpen(true);
    };

    window.addEventListener('openAddBookmark', handleOpenAddBookmark);
    return () => {
      window.removeEventListener('openAddBookmark', handleOpenAddBookmark);
    };
  }, []);

  const handleSelectFolder = (folderId: string) => {
    setSelectedFolder(folderId);
    if (folderId === "all") {
      navigate("/");
    } else if (folderId === "favorites" || folderId === "recent") {
      navigate(`/${folderId}`);
    } else {
      navigate(`/folder/${folderId}`);
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar 
          selectedFolder={selectedFolder}
          onSelectFolder={handleSelectFolder}
        />
        
        <main className="flex-1 flex flex-col">
          <Header 
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAddBookmark={() => setIsAddDialogOpen(true)}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
          />
          
          <div className="flex-1 p-4 md:p-6 lg:p-8">
            <BookmarkGrid 
              selectedFolder={selectedFolder}
              searchQuery={searchQuery}
              viewMode={viewMode}
            />
          </div>

          {/* Floating Action Button for Mobile */}
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg md:hidden z-50"
            style={{
              background: 'var(--gradient-primary)',
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            <Plus className="h-6 w-6" />
          </Button>

          <AddBookmarkDialog 
            open={isAddDialogOpen}
            onOpenChange={setIsAddDialogOpen}
          />
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Index;
