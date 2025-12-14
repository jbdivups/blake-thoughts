import { useState } from 'react';
import { useSeoMeta } from '@unhead/react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useUploadFile } from '@/hooks/useUploadFile';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Image, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/useToast';

const WriteBlogPost = () => {
  const { user } = useCurrentUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { mutate: publishEvent, isPending: isPublishing } = useNostrPublish();
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [uploadedImages, setUploadedImages] = useState<Array<{ url: string; mimeType: string; size: number }>>([]);

  useSeoMeta({
    title: 'Write a New Post - My Private Blog',
    description: 'Write a new blog post',
  });

  if (!user) {
    navigate('/');
    return null;
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      try {
        const tags = await uploadFile(file);
        const urlTag = tags.find(([name]) => name === 'url');
        const mimeTag = tags.find(([name]) => name === 'm');
        const sizeTag = tags.find(([name]) => name === 'size');

        if (urlTag) {
          setUploadedImages(prev => [...prev, {
            url: urlTag[1],
            mimeType: mimeTag?.[1] || 'image/jpeg',
            size: parseInt(sizeTag?.[1] || '0')
          }]);
        }
      } catch (error) {
        toast({
          title: 'Upload failed',
          description: 'Failed to upload image. Please try again.',
          variant: 'destructive',
        });
      }
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast({
        title: 'Missing information',
        description: 'Please add a title and some content to your post!',
        variant: 'destructive',
      });
      return;
    }

    // Build content with image URLs
    let postContent = content;
    if (uploadedImages.length > 0) {
      postContent += '\n\n' + uploadedImages.map(img => img.url).join('\n');
    }

    // Build tags
    const tags: string[][] = [
      ['title', title],
      ['t', 'blog'],
      ['t', 'private-blog'],
    ];

    // Add imeta tags for each image
    uploadedImages.forEach(img => {
      tags.push([
        'imeta',
        `url ${img.url}`,
        `m ${img.mimeType}`,
        `size ${img.size}`
      ]);
    });

    publishEvent(
      { kind: 30023, content: postContent, tags },
      {
        onSuccess: () => {
          toast({
            title: '🎉 Post published!',
            description: 'Your awesome blog post is now live!',
          });
          navigate('/');
        },
        onError: () => {
          toast({
            title: 'Publishing failed',
            description: 'Could not publish your post. Please try again.',
            variant: 'destructive',
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-blue-900/20">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2.5 rounded-2xl shadow-lg transform rotate-3">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                  Write New Post
                </h1>
                <p className="text-xs text-muted-foreground">Share what's on your mind!</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="shadow-xl border-2 border-purple-100 dark:border-purple-900">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-purple-500" />
              Create Your Blog Post
            </CardTitle>
            <CardDescription>
              Write about your day, share your thoughts, or tell a story!
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-base font-semibold">
                  Post Title ✨
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What's your post about?"
                  className="text-lg border-2 border-purple-200 dark:border-purple-800 focus:border-purple-500"
                  disabled={isPublishing}
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content" className="text-base font-semibold">
                  Your Story 📝
                </Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write about your day, your thoughts, or anything you want to share..."
                  rows={12}
                  className="text-base border-2 border-purple-200 dark:border-purple-800 focus:border-purple-500 resize-none"
                  disabled={isPublishing}
                />
                <p className="text-xs text-muted-foreground">
                  Tip: Be creative! You can write stories, journal entries, or anything you like 🎨
                </p>
              </div>

              {/* Image Upload */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Add Photos 📸</Label>
                <div className="border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={isUploading || isPublishing}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    {isUploading ? (
                      <Loader2 className="h-10 w-10 text-purple-500 animate-spin" />
                    ) : (
                      <Upload className="h-10 w-10 text-purple-500" />
                    )}
                    <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                      {isUploading ? 'Uploading...' : 'Click to upload photos'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      You can add multiple photos!
                    </p>
                  </label>
                </div>

                {/* Image Previews */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                    {uploadedImages.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img.url}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border-2 border-purple-200 dark:border-purple-800"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          disabled={isPublishing}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={isPublishing || isUploading}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg text-lg py-6"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Publish Post
                    </>
                  )}
                </Button>
                <Link to="/">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isPublishing}
                    className="border-2 border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950 py-6"
                  >
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default WriteBlogPost;
