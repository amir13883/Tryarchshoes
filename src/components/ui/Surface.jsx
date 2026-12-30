import { cx } from '../../utils/format'

/**
 * A raised, static surface: layered shadow for depth, a deeper shadow on hover.
 * Nothing moves with the pointer.
 */
export default function Surface({ as: Tag = 'div', className = '', children, ...rest }) {
  return (
    <Tag className={cx('surface', className)} {...rest}>
      {children}
    </Tag>
  )
}
