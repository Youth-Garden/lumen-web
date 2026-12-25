'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useTranslations } from 'next-intl';
import { useToggle } from '@lumen/hooks';

import { UserInfo } from '@/services/auth';

import { ProfileForm } from './profile-form';

interface ProfileCardProps {
  user: UserInfo | null;
}

export function ProfileCard({ user }: ProfileCardProps) {
  const t = useTranslations('Settings');
  const [isEditing, , setIsEditing] = useToggle(false);

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((namePart) => namePart[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : (user?.email?.[0]?.toUpperCase() ?? '?');

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>{t('profile.title')}</CardTitle>
        {!isEditing && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
          >
            <Icons name="edit" />
            {t('buttons.edit')}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-4 pt-2">
          <Avatar className="h-16 w-16 shrink-0">
            <AvatarImage
              src={user?.avatarUrl}
              alt={user?.fullName ?? 'Avatar'}
            />
            <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary-strong">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold text-foreground break-words">
              {user?.fullName ?? '—'}
            </p>
            <p className="text-sm text-muted-foreground break-words">
              {user?.email}
            </p>
            {user?.phone && (
              <p className="text-sm text-muted-foreground break-words">
                {user.phone}
              </p>
            )}
          </div>
        </div>

        {isEditing && user && (
          <ProfileForm user={user} onClose={() => setIsEditing(false)} />
        )}
      </CardContent>
    </Card>
  );
}
