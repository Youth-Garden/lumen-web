import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Folder, FolderTopic } from '@/services/vocabulary';
import en from '@/shared/i18n/messages/en.json';

import { FolderCard } from '../cards/folder-card';
import { FolderTopicGrid } from '../folder-detail/folder-topic-grid';

vi.mock('next/image', () => ({
  default: ({
    fill: _fill,
    ...props
  }: ComponentProps<'img'> & { fill?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ''} />
  ),
}));

vi.mock('@/shared/i18n/routing', () => ({
  Link: ({ children, ...props }: ComponentProps<'a'>) => (
    <a {...props}>{children}</a>
  ),
}));

const sampleFolder: Folder = {
  id: 'folder-1',
  name: { en: 'Core Words', vi: 'Từ cốt lõi' },
  description: {},
  category: { en: 'General' },
  imageUrl: '/images/vocabulary/folders/core.webp',
  isSystem: true,
  wordCount: 50,
  learnedCount: 10,
  dueCount: 3,
};

const sampleTopics: FolderTopic[] = [
  {
    id: 'topic-1',
    name: { en: 'Food', vi: 'Ẩm thực' },
    topic: { en: 'Food', vi: 'Ẩm thực' },
    imageUrl: '/images/vocabulary/topics/food.webp',
    topicImageUrl: '/images/vocabulary/topics/food.webp',
    count: 20,
    learnedCount: 5,
    dueCount: 2,
  },
];

describe('FolderCard and FolderTopicGrid accessibility', () => {
  afterEach(cleanup);

  it('should render FolderCard as a real link without nested buttons and with empty image alt', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <FolderCard
          folder={sampleFolder}
          isActive={false}
          href="/vocabulary/folders/folder-1"
        />
      </NextIntlClientProvider>,
    );

    const link = screen.getByRole('link', { name: /Core Words/ });
    expect(link.getAttribute('href')).toBe('/vocabulary/folders/folder-1');
    expect(link.querySelector('button')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
  });

  it('should render FolderCard as a button when selecting in place', () => {
    const onSelectFolder = vi.fn();
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <FolderCard
          folder={sampleFolder}
          isActive={true}
          onSelectFolder={onSelectFolder}
        />
      </NextIntlClientProvider>,
    );

    const button = screen.getByRole('button', { name: /Core Words/ });
    expect(button.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(button);
    expect(onSelectFolder).toHaveBeenCalledWith('folder-1');
  });

  it('should render FolderTopicGrid items as real links without nested buttons and with empty image alt', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <FolderTopicGrid
          folderName="Core Words"
          selectedTopic={null}
          topics={sampleTopics}
          getTopicHref={(id) => `/vocabulary/folders/folder-1/topics/${id}`}
        />
      </NextIntlClientProvider>,
    );

    const link = screen.getByRole('link', { name: /Food/ });
    expect(link.getAttribute('href')).toBe(
      '/vocabulary/folders/folder-1/topics/topic-1',
    );
    expect(link.querySelector('button')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
  });
});
