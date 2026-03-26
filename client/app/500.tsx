import Link from 'next/link';
import { FileQuestion, Home, Mail } from 'lucide-react';

export default function ErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-red-100 rounded-full">
            <FileQuestion className="h-12 w-12 text-red-500" />
          </div>
        </div>
        <h1 className="text-6xl font-bold text-gray-900 mb-4">500</h1>
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Server Error</h2>
        <p className="text-gray-600 mb-8">
          Something went wrong on our end. We're working to fix it.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Home className="h-4 w-4" />
            Go to Homepage
          </Link>
          <a
            href="mailto:support@pyqvault.in"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
}
