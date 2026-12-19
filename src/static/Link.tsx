import type { ComponentProps } from 'react'
import { routeHref } from './navigation'

export default function Link({ href, ...props }: ComponentProps<'a'> & {href: string}) {
  return <a {...props} href={routeHref(href)} />
}
