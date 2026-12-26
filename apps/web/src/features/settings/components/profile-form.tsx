'use client';

import { getInvalidFields } from '@lumen/shared-api';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  useZodForm,
} from '@lumen/uikit/components';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { useUpdateProfile } from '@/features/auth/hooks/use-update-profile';
import { UserInfo } from '@/services/auth';

import { toUpdateProfilePayload } from '../utils/profile.utils';
import { getProfileSchema, type ProfileFormData } from '../validations/profile';

interface ProfileFormProps {
  user: UserInfo;
  onClose: () => void;
}

export function ProfileForm({ user, onClose }: ProfileFormProps) {
  const t = useTranslations('Settings');
  const tValidation = useTranslations('Settings.profile.validation');
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const form = useZodForm<ProfileFormData>(getProfileSchema(tValidation), {
    defaultValues: {
      fullName: user.fullName ?? '',
      avatarUrl: user.avatarUrl ?? '',
      phone: user.phone ?? '',
    },
  });
  const { dirtyFields } = form.formState;

  const handleSubmit = form.handleSubmit((values) => {
    updateProfile(toUpdateProfilePayload(values, dirtyFields), {
      onSuccess: () => {
        toast.success(t('profileUpdateSuccess'));
        onClose();
      },
      onError: (error) => {
        const invalidFields = getInvalidFields(error);
        (['fullName', 'avatarUrl', 'phone'] as const)
          .filter((name) => invalidFields.includes(name))
          .forEach((name) =>
            form.setError(name, { message: tValidation('rejected') }),
          );
      },
    });
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('profile.fullName')}</FormLabel>
                <FormControl>
                  <Input
                    autoComplete="name"
                    placeholder={t('profile.fullNamePlaceholder')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('profile.phone')}</FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    autoComplete="tel"
                    placeholder={t('profile.phonePlaceholder')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="avatarUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('profile.avatarUrl')}</FormLabel>
              <FormControl>
                <Input
                  type="url"
                  placeholder={t('profile.avatarUrlPlaceholder')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2">
          <Button type="submit" size="sm" loading={isPending}>
            {t('buttons.saveChanges')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
          >
            {t('buttons.cancel')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
