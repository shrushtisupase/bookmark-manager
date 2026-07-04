import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useCreateFolderMutation } from "@/store/api";
import { useToast } from "@/hooks/use-toast";

interface AddFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddFolderDialog({ open, onOpenChange }: AddFolderDialogProps) {
  const [name, setName] = useState("");
  const [createFolder, { isLoading }] = useCreateFolderMutation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) return;
    
    try {
      await createFolder({
        name: name.trim(),
      }).unwrap();
      
      toast({
        title: "Folder created",
        description: name.trim()
      });
      
      onOpenChange(false);
      setName("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.data?.error || "Failed to create folder",
        variant: "destructive"
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create New Folder</DialogTitle>
          <DialogDescription>
            Organize your bookmarks into folders
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Folder Name *</Label>
            <Input
              id="name"
              type="text"
              placeholder="My Folder"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="bg-background/50"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isLoading || !name.trim()}
              style={{
                background: 'var(--gradient-primary)',
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              {isLoading ? "Creating..." : "Create Folder"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
