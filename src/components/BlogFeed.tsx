import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { NostrEvent } from '@nostrify/nostrify';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/card';
import { Calendar, Image as ImageIcon, Sparkles } from 'lucide-react';
import { useMemo } from 'react';

function validateBlogPost(event: NostrEvent): boolean {
  if (event.kind !== 30023) return false;
  
  const title = event.tags.find(([name]) => name === 'title')?.[1];
  if (!title) return false;
  
  return true;
}

export function BlogFeed() {
  const { nostr } = useNostr();
  const { user } = useCurrentUser();

  const { data: posts, isLoading } = useQuery({
    queryKey: ['blog-posts', user?.pubkey],
    queryFn: async (c) => {
      if (!user) return [];
      
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      const events = await nostr.query(
        [{ kinds: [30023], authors: [user.pubkey], limit: 50 }],
        { signal }
      );
      
      return events.filter(validateBlogPost).sort((a, b) => b.created_at - a.created_at);
    },
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="shadow-lg">
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/4 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full mt-2" />
              <Skeleton className="h-4 w-2/3 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-dashed border-2 border-purple-300 dark:border-purple-700 shadow-xl">
          <CardContent className="py-16 px-8 text-center">
            <div className="max-w-sm mx-auto space-y-6">
              <div className="flex justify-center">
                <div className="bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 p-6 rounded-full">
                  <Sparkles className="h-12 w-12 text-purple-500" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2 text-purple-900 dark:text-purple-100">
                  No posts yet! 🚀
                </h3>
                <p className="text-muted-foreground">
                  Click the "Write Post" button above to create your first blog post and share your story!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
          Your Posts
        </h2>
        <p className="text-muted-foreground mt-2">You have {posts.length} awesome {posts.length === 1 ? 'post' : 'posts'}!</p>
      </div>

      {posts.map((post) => (
        <BlogPostCard key={post.id} event={post} />
      ))}
    </div>
  );
}

function BlogPostCard({ event }: { event: NostrEvent }) {
  const title = event.tags.find(([name]) => name === 'title')?.[1] || 'Untitled Post';
  
  // Extract image URLs from content and imeta tags
  const images = useMemo(() => {
    const urls: string[] = [];
    
    // Get images from imeta tags
    event.tags.forEach(tag => {
      if (tag[0] === 'imeta') {
        const urlPart = tag.find(part => part.startsWith('url '));
        if (urlPart) {
          urls.push(urlPart.replace('url ', ''));
        }
      }
    });
    
    return urls;
  }, [event.tags]);

  // Remove image URLs from content for display
  const displayContent = useMemo(() => {
    let content = event.content;
    images.forEach(url => {
      content = content.replace(url, '').trim();
    });
    return content;
  }, [event.content, images]);

  const formattedDate = new Date(event.created_at * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const formattedTime = new Date(event.created_at * 1000).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <Card className="shadow-xl hover:shadow-2xl transition-shadow border-2 border-purple-100 dark:border-purple-900 overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 border-b-2 border-purple-100 dark:border-purple-900">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-2xl font-bold text-purple-900 dark:text-purple-100 flex-1">
            {title}
          </h3>
          {images.length > 0 && (
            <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/50 px-3 py-1.5 rounded-full">
              <ImageIcon className="h-4 w-4" />
              <span className="text-xs font-medium">{images.length}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
          <Calendar className="h-4 w-4" />
          <span>{formattedDate} at {formattedTime}</span>
        </div>
      </CardHeader>
      
      <CardContent className="pt-6">
        {/* Images Grid */}
        {images.length > 0 && (
          <div className={`mb-6 grid gap-4 ${
            images.length === 1 
              ? 'grid-cols-1' 
              : images.length === 2 
              ? 'grid-cols-2' 
              : 'grid-cols-2 md:grid-cols-3'
          }`}>
            {images.map((url, index) => (
              <div key={index} className="relative group overflow-hidden rounded-lg border-2 border-purple-200 dark:border-purple-800">
                <img
                  src={url}
                  alt={`${title} - Image ${index + 1}`}
                  className="w-full h-48 object-cover transition-transform group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="prose prose-purple dark:prose-invert max-w-none">
          <p className="text-base leading-relaxed whitespace-pre-wrap break-words">
            {displayContent}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
