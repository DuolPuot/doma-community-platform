import Image from 'next/image'
import clsx from 'clsx'

type Props = {
  src: string
  alt: string           // required — no empty alt text allowed
  width?: number
  height?: number
  fill?: boolean
  className?: string
  priority?: boolean
}

export default function LazyImage({ src, alt, width, height, fill, className, priority }: Props) {
  if (!alt) throw new Error('LazyImage: alt text is required for accessibility')

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        className={clsx('object-cover', className)}
        sizes="(max-width: 768px) 100vw, 50vw"
        loading={priority ? 'eager' : 'lazy'}
        priority={priority}
      />
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width ?? 800}
      height={height ?? 450}
      className={clsx('w-full h-auto', className)}
      loading={priority ? 'eager' : 'lazy'}
      priority={priority}
    />
  )
}
