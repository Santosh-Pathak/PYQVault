export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">PYQVault</h1>
        <p className="text-muted-foreground">Previous Year Question Papers Platform</p>
        <div className="mt-8 space-x-4">
          <a href="/admin/login" className="text-primary hover:underline">Admin Login</a>
          <a href="/search" className="text-primary hover:underline">Search Papers</a>
        </div>
      </div>
    </div>
  );
}
