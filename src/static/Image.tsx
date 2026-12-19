type ImageProps = {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  unoptimized?: boolean
}

export default function Image({ src, alt, width, height, className }: ImageProps) {
  // GitHub Pages has no image proxy. These files are already optimised locally.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src.replace(/^\//, '')} alt={alt} width={width} height={height} className={className} />
}
