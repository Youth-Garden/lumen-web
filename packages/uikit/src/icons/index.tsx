import { registry, type IconName } from './registry';
import type { IconComponent, IconProps } from './types';

export interface IconsProps extends IconProps {
  name: IconName;
}

export function Icons({ name, size = 24, ...props }: IconsProps) {
  const Icon: IconComponent = registry[name];

  return (
    <Icon
      size={size}
      color="currentColor"
      aria-hidden={props['aria-label'] ? undefined : true}
      {...props}
    />
  );
}

export type { IconName } from './registry';
export type { IconProps, IconComponent } from './types';
