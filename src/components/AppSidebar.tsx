import { Folder, Star, Clock, Tag, Settings, Plus } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useGetFoldersQuery } from "@/store/api";
import { useState } from "react";
import { AddFolderDialog } from "@/components/AddFolderDialog";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/store";

interface AppSidebarProps {
  selectedFolder: string;
  onSelectFolder: (folderId: string) => void;
}

const specialFolders = [
  { id: "all", title: "All Bookmarks", icon: Folder },
  { id: "favorites", title: "Favorites", icon: Star },
  { id: "recent", title: "Recent", icon: Clock },
];

export function AppSidebar({ selectedFolder, onSelectFolder }: AppSidebarProps) {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const { data: folders = [], isLoading } = useGetFoldersQuery();
  const [isAddFolderDialogOpen, setIsAddFolderDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <Sidebar className={isCollapsed ? "w-14" : "w-64"} collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div>
              <h2 className="text-xl font-bold gradient-text">Spindle</h2>
              {user && (
                <p className="text-xs text-muted-foreground">
                  Welcome back, {user.name.split(' ')[0]}!
                </p>
              )}
            </div>
          )}
          <SidebarTrigger />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {!isCollapsed && (
            <div className="px-4 py-2 flex items-center justify-between">
              <SidebarGroupLabel>Folders</SidebarGroupLabel>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6"
                onClick={() => setIsAddFolderDialogOpen(true)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}

          <SidebarGroupContent>
            <SidebarMenu>
              {/* Special folders */}
              {specialFolders.map((folder) => (
                <SidebarMenuItem key={folder.id}>
                  <SidebarMenuButton
                    onClick={() => onSelectFolder(folder.id)}
                    isActive={selectedFolder === folder.id}
                    tooltip={isCollapsed ? folder.title : undefined}
                    className="transition-all"
                  >
                    <folder.icon className="h-4 w-4" />
                    {!isCollapsed && <span>{folder.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              
                {/* User folders */}
                {isLoading ? (
                  <>
                    <SidebarMenuItem>
                      <div className="h-8 bg-muted/20 rounded animate-pulse" />
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <div className="h-8 bg-muted/20 rounded animate-pulse" />
                    </SidebarMenuItem>
                  </>
                ) : folders.length > 0 ? (
                  folders.map((folder) => (
                    <SidebarMenuItem key={folder.id}>
                      <SidebarMenuButton
                        onClick={() => onSelectFolder(folder.id.toString())}
                        isActive={selectedFolder === folder.id.toString()}
                        tooltip={isCollapsed ? folder.name : undefined}
                        className="transition-all"
                      >
                        <Folder className="h-4 w-4" />
                        {!isCollapsed && <span>{folder.name}</span>}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))
                ) : (
                  !isCollapsed && (
                    <SidebarMenuItem>
                      <div className="px-2 py-1 text-xs text-muted-foreground">
                        No folders yet
                      </div>
                    </SidebarMenuItem>
                  )
                )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto p-4 border-t border-sidebar-border">
          <SidebarMenuButton 
            tooltip={isCollapsed ? "Settings" : undefined}
            onClick={() => navigate("/settings")}
          >
            <Settings className="h-4 w-4" />
            {!isCollapsed && <span>Settings</span>}
          </SidebarMenuButton>
        </div>
      </SidebarContent>
      
      <AddFolderDialog 
        open={isAddFolderDialogOpen}
        onOpenChange={setIsAddFolderDialogOpen}
      />
    </Sidebar>
  );
}
