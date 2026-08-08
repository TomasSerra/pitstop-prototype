import Image from 'next/image'
import { cn } from '@/lib/utils'
import { serviceIconPath } from '@/lib/pitstop/services'

export function ServiceIcon({
  type,
  className,
  imageClassName,
}: {
  type: string
  className?: string
  imageClassName?: string
}) {
  return (
    <span
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-[12px] bg-neutral-100',
        className,
      )}
    >
      <Image
        src={serviceIconPath(type)}
        alt=""
        width={44}
        height={44}
        className={cn('size-9 object-contain', imageClassName)}
      />
    </span>
  )
}
