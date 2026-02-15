import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground p-4">
      <Card className="w-full max-w-md bg-card/50 backdrop-blur border-border">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2 text-destructive">
            <AlertCircle className="h-8 w-8" />
            <h1 className="text-2xl font-bold">404 Page Not Found</h1>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            The secret page you are looking for has been redacted.
          </p>
          <div className="mt-8">
            <Link href="/" className="text-primary hover:underline underline-offset-4">
              Return to Base
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
