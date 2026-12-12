import { Link, Text, type Styles } from '@react-pdf/renderer'
import type { RichText, TextSpan } from '~/cv'
import { linkHref } from '~/render/format/links'

type Style = Styles[string]

function spanStyle(span: TextSpan): Style {
  return {
    fontWeight: span.bold ? 700 : 400,
    fontStyle: span.italic ? 'italic' : 'normal',
  }
}

type RichTextSpansProps = {
  text: RichText
  linkStyle?: Style
}

/**
 * The spans of a rich text as nested react-pdf text: bold, italic and working
 * links. Put it inside a `<Text>` that sets the font and size.
 */
export function RichTextSpans({ text, linkStyle }: RichTextSpansProps) {
  return text.map((span, index) => {
    const href = span.href ? linkHref(span.href) : ''
    return href ? (
      <Link key={index} src={href} style={[spanStyle(span), linkStyle ?? {}]}>
        {span.text}
      </Link>
    ) : (
      <Text key={index} style={spanStyle(span)}>
        {span.text}
      </Text>
    )
  })
}
