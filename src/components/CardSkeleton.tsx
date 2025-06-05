import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function CardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Wallets</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-2">
              <div className="bg-muted h-4 w-1/3 rounded"></div>
              <div className="bg-muted h-4 w-1/3 rounded"></div>
              <div className="bg-muted h-4 w-1/3 rounded"></div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
