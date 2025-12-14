import { useSeoMeta } from '@unhead/react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { LoginArea } from '@/components/auth/LoginArea';
import { BlogFeed } from '@/components/BlogFeed';
import { Button } from '@/components/ui/button';
import { PenLine, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const Index = () => {
  const { user } = useCurrentUser();

  useSeoMeta({
    title: 'My Private Blog - Share Your Awesome Stories!',
    description: 'A private blog where you can write about your day, share photos, and express yourself!',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-blue-900/20">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2.5 rounded-2xl shadow-lg transform rotate-3">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                  My Private Blog
                </h1>
                <p className="text-xs text-muted-foreground">Share your amazing stories!</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {user && (
                <Link to="/write">
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-md">
                    <PenLine className="h-4 w-4 mr-2" />
                    Write Post
                  </Button>
                </Link>
              )}
              <LoginArea className="max-w-60" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!user ? (
          <div className="max-w-2xl mx-auto text-center py-20">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-12 border-4 border-purple-200 dark:border-purple-800">
              <div className="mb-8 flex justify-center">
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-6 rounded-full shadow-lg animate-bounce">
                  <Sparkles className="h-16 w-16 text-white" />
                </div>
              </div>
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                Welcome to Your Blog! 🎉
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                This is your own private space to write about your day, share cool photos, and express yourself!
              </p>
              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-6 mb-8">
                <p className="text-sm text-muted-foreground">
                  <strong>What's cool about this blog:</strong>
                </p>
                <ul className="text-left mt-4 space-y-2 text-sm text-muted-foreground">
                  <li>✨ Write posts with photos and text</li>
                  <li>🔒 It's private - only you can see your posts</li>
                  <li>🎨 Express yourself creatively</li>
                  <li>📱 Works on your phone or computer</li>
                </ul>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                Log in to start writing!
              </p>
            </div>
          </div>
        ) : (
          <BlogFeed />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 py-8 border-t bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Made with 💜 for creative minds • <a href="https://shakespeare.diy" target="_blank" rel="noopener noreferrer" className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">Vibed with Shakespeare</a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
