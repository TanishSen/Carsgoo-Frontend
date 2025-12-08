import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface MultiPhotoUploadProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  onFilesChange?: (files: File[]) => void;
  maxPhotos?: number;
  minPhotos?: number;
}

export function MultiPhotoUpload({ photos, onChange, onFilesChange, maxPhotos = 10, minPhotos = 4 }: MultiPhotoUploadProps) {
  const [urlInput, setUrlInput] = useState('');

  const handleAddUrl = () => {
    if (urlInput.trim() && photos.length < maxPhotos) {
      onChange([...photos, urlInput.trim()]);
      setUrlInput('');
    }
  };

  const handleRemovePhoto = (index: number) => {
    onChange(photos.filter((_, i) => i !== index));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    console.log('📁 Files selected:', files.length);

    const fileArray = Array.from(files);
    
    // Log each file's details
    fileArray.forEach(file => {
      console.log('📄 File details:', {
        name: file.name,
        type: file.type,
        size: file.size,
      });
    });
    
    // Filter only allowed image types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const validFiles = fileArray.filter(file => {
      if (!allowedTypes.includes(file.type)) {
        console.warn('❌ Rejected file:', file.name, 'Type:', file.type);
        alert(`File "${file.name}" is type ${file.type} which is not allowed.\nOnly JPEG, PNG, and WEBP images are accepted.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) {
      e.target.value = '';
      return;
    }

    const remainingSlots = maxPhotos - photos.length;
    const filesToUpload = validFiles.slice(0, remainingSlots);

    console.log('✅ Valid files to upload:', filesToUpload.map(f => ({ name: f.name, type: f.type })));

    // Immediately send files to parent
    if (onFilesChange) {
      onFilesChange(filesToUpload);
      console.log('📤 Files sent to parent');
    }

    // Generate preview URLs for display
    const previewPromises = filesToUpload.map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          console.log('🖼️ Preview generated for:', file.name);
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    });

    // Once all previews are ready, update photos
    Promise.all(previewPromises).then((previews) => {
      console.log('✨ All previews ready, updating UI with', previews.length, 'images');
      onChange([...photos, ...previews]);
    });

    // Reset input
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base">
          Car Photos ({photos.length}/{maxPhotos})
          {photos.length < minPhotos && (
            <span className="text-red-500 text-sm ml-2">* Minimum {minPhotos} photos required</span>
          )}
        </Label>
        {photos.length < maxPhotos && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => document.getElementById('photo-file-input')?.click()}
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload Files
            </Button>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        id="photo-file-input"
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        multiple
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* URL Input */}
      {photos.length < maxPhotos && (
        <div className="flex gap-2">
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Or paste image URL"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddUrl();
              }
            }}
          />
          <Button
            type="button"
            onClick={handleAddUrl}
            variant="secondary"
            disabled={!urlInput.trim()}
          >
            Add
          </Button>
        </div>
      )}

      {/* Photo Grid */}
      {photos.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo, index) => (
            <Card key={index} className="relative group overflow-hidden">
              <CardContent className="p-2">
                <div className="aspect-video relative bg-muted rounded-md overflow-hidden">
                  <img
                    src={photo}
                    alt={`Car photo ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" font-size="14" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3ENo Image%3C/text%3E%3C/svg%3E';
                    }}
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRemovePhoto(index)}
                      className="gap-2"
                    >
                      <X className="w-4 h-4" />
                      Remove
                    </Button>
                  </div>
                  {index === 0 && (
                    <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                      Primary
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <ImageIcon className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground mb-2">
              No photos added yet
            </p>
            <p className="text-xs text-muted-foreground">
              Upload files or paste image URLs to add photos
            </p>
          </CardContent>
        </Card>
      )}

      {photos.length > 0 && (
        <p className="text-xs text-muted-foreground">
          The first photo will be used as the primary image
        </p>
      )}
    </div>
  );
}
