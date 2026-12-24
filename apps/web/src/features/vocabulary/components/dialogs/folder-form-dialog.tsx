'use client';

import { getInvalidFields } from '@lumen/shared-api';
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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

import {
  getFolderSchema,
  type FolderFormData,
} from '@/features/vocabulary/validations/folder';

const FIELDS = [
  {
    name: 'name',
    label: 'folderName',
    placeholder: 'folderNamePlaceholder',
  },
  {
    name: 'description',
    label: 'folderDescription',
    placeholder: 'folderDescriptionPlaceholder',
  },
] as const;

interface FolderFormDialogProps {
  isOpen?: boolean;
  onDismiss?: () => void;
  title: string;
  defaultValues: FolderFormData;
  isPending: boolean;
  /** Rejects when saving fails; the dialog then stays open. */
  onSave: (values: FolderFormData) => Promise<void>;
}

export function FolderFormDialog({
  isOpen,
  onDismiss,
  title,
  defaultValues,
  isPending,
  onSave,
}: FolderFormDialogProps) {
  const t = useTranslations('Vocabulary.Folders');
  const tValidation = useTranslations('Vocabulary.Folders.validation');
  const form = useZodForm<FolderFormData>(getFolderSchema(tValidation), {
    defaultValues,
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      await onSave(values);
      onDismiss?.();
    } catch (error) {
      // CoreService already shows the error toast.
      const invalidFields = getInvalidFields(error);
      FIELDS.filter(({ name }) => invalidFields.includes(name)).forEach(
        ({ name }) => form.setError(name, { message: tValidation('rejected') }),
      );
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onDismiss?.()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader align="center">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {FIELDS.map(({ name, label, placeholder }) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t(label)}</FormLabel>
                    <FormControl>
                      <Input placeholder={t(placeholder)} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}

            <div className="flex justify-end pt-4">
              <Button type="submit" loading={isPending}>
                {t('saveFolder')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
