import { cn } from '@/lib/utils';

type NextLogoProps = {
  alt?: string;
  className?: string;
};

export function NextLogo({ alt = 'NEXT', className }: NextLogoProps) {
  return (
    <span className={cn('next-logo relative inline-flex shrink-0 items-center justify-center', className)}>
      <img
        src={`${import.meta.env.BASE_URL}brand/next-logo-for-dark.png`}
        alt={alt}
        className="next-logo__mark next-logo__on-dark h-full w-full object-contain"
      />
      <img
        src={`${import.meta.env.BASE_URL}brand/next-logo-for-light.png`}
        alt={alt}
        className="next-logo__mark next-logo__on-light h-full w-full object-contain"
      />
    </span>
  );
}
