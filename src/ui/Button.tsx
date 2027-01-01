import { createElement, type ComponentProps, type ElementType } from 'react'
import clsx from 'clsx'
import styles from './controls.module.css'

export type Variant = 'primary' | 'outline' | 'ghost' | 'soft' | 'text'
export type ButtonSize = 'icon' | 'sm' | 'md' | 'lg'
export interface ButtonStyle {
  variant?: Variant
  size?: ButtonSize
  className?: string
}

function buttonClass({ variant = 'outline', size = 'md', className }: ButtonStyle) {
  return clsx(styles.btn, styles[variant], styles[size], className)
}

export type ButtonProps = ComponentProps<'button'> & ButtonStyle

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      data-slot="button"
      data-size={size ?? 'md'}
      type={type}
      className={buttonClass({ variant, size, className })}
      {...props}
    />
  )
}

export type ActionProps<C extends ElementType = 'a'> = ButtonStyle & { as?: C } & Omit<
    ComponentProps<C>,
    keyof ButtonStyle | 'as'
  >

export function Action<C extends ElementType = 'a'>({
  as,
  variant,
  size,
  className,
  ...props
}: ActionProps<C>) {
  return createElement(as ?? 'a', {
    'data-slot': 'button',
    'data-size': size ?? 'md',
    ...props,
    className: buttonClass({ variant, size, className }),
  })
}
