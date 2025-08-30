import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuth } from '@/contexts/AuthContext'
import { LogOut } from 'lucide-react'

export function UserProfile() {
  const { user, signOut } = useAuth()

  if (!user) return null

  const userMetadata = user.user_metadata
  const displayName = userMetadata?.full_name || userMetadata?.name || user.email
  const avatarUrl = userMetadata?.avatar_url || userMetadata?.picture
  const initials = displayName ? displayName.charAt(0).toUpperCase() : 'U'

  return (
    <div className="flex items-center space-x-4">
      <Avatar>
        <AvatarImage src={avatarUrl} alt={displayName} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="text-sm font-medium">{displayName}</span>
        <span className="text-xs text-muted-foreground">{user.email}</span>
      </div>
      <Button variant="outline" size="sm" onClick={signOut}>
        <LogOut className="h-4 w-4 mr-2" />
        Sign Out
      </Button>
    </div>
  )
}