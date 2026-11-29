import type { SearchScope } from './SearchForm'
import { BASE_URL, BLOG_DIR } from '@/lib/env'

export default function SearchGoogle({
	query,
	scope,
	path,
}: {
	query: string
	scope?: SearchScope
	path?: string
}) {
	const href = [
		`https://www.google.com/search?q=${encodeURIComponent(query)} `,
		`site:${BASE_URL}`,
		scope === 'path' && path
			? `/${path.replace(/\/?\*$/, '')}`
			: scope === 'blog posts'
				? `/${BLOG_DIR}`
				: '',
	].join('')

	return (
		<p className="text-ink/50 text-center text-sm">
			<a
				className="hover:underline"
				href={href}
				target="_blank"
				rel="noreferrer"
			>
				Search on Google
			</a>
		</p>
	)
}
