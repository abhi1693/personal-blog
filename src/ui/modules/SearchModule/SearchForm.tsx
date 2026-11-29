'use client'

import css from './SearchForm.module.css'
import SearchGoogle from './SearchGoogle'
import resolveUrl from '@/lib/resolveUrl'
import { cn, count } from '@/lib/utils'
import Loading from '@/ui/Loading'
import { useQueryState } from 'nuqs'
import { useEffect, useState } from 'react'
import { VscSearch } from 'react-icons/vsc'

export type SearchScope = 'all' | 'pages' | 'path' | 'blog posts'

/**
 * @note Remember to wrap this component in a Suspense
 */
export default function SearchForm({
	className,
	scope,
	path,
	...props
}: Partial<{
	scope: SearchScope
	path: string
}> &
	React.ComponentProps<'search'>) {
	const [query, setQuery] = useQueryState('query', { defaultValue: '' })
	const term = query.trim()
	const [showLinkedResults, setShowLinkedResults] = useState(() => !!term)
	const [response, setResponse] = useState<{
		term: string
		scope?: SearchScope
		path?: string
		results: Sanity.PageBase[] | null
	}>()
	const currentResponse =
		response?.term === term &&
		response.scope === scope &&
		response.path === path
			? response
			: undefined
	const results = currentResponse?.results
	const loading = !currentResponse

	useEffect(() => {
		if (!term) return

		const controller = new AbortController()
		const timeout = setTimeout(async () => {
			try {
				const params = new URLSearchParams({ query: term })
				if (scope) params.set('scope', scope)
				if (path) params.set('path', path)
				const response = await fetch(`/api/search?${params}`, {
					signal: controller.signal,
				})
				if (!response.ok) throw new Error('Search request failed')
				const results: Sanity.PageBase[] = await response.json()
				if (!controller.signal.aborted)
					setResponse({ term, scope, path, results })
			} catch {
				if (!controller.signal.aborted)
					setResponse({ term, scope, path, results: null })
			}
		}, 300)

		return () => {
			controller.abort()
			clearTimeout(timeout)
		}
	}, [term, scope, path])

	return (
		<search
			className={cn(css.root, 'relative', className)}
			data-show-linked-results={showLinkedResults || undefined}
			{...props}
		>
			<label className="input focus-within:border-ink/50 relative z-[2] flex items-center gap-2">
				<VscSearch />

				<input
					className="grow outline-none"
					name="query"
					type="search"
					placeholder={
						scope && scope !== 'all'
							? `Search ${scope === 'path' ? 'pages' : scope}`
							: 'Search'
					}
					value={query}
					onChange={(event) => {
						setShowLinkedResults(false)
						void setQuery(event.currentTarget.value)
					}}
				/>
			</label>

			{term && (
				<div
					className={cn(
						css.results,
						'anim-fade-to-b absolute inset-x-0 top-full z-[1]',
					)}
				>
					<div className="frosted-glass bg-canvas border-ink/10 mt-1 max-h-[20em] space-y-2 overflow-y-auto rounded border py-2 shadow-md *:px-3">
						{loading ? (
							<Loading className="text-ink/50 justify-center p-4 text-sm">
								Searching...
							</Loading>
						) : (
							<>
								{results ? (
									<p className="text-ink/50 text-center text-sm">
										<span className="line-clamp-1">
											{count(results, 'result')} found for{' '}
											<output>&#34;{term}&#34;</output>
										</span>
									</p>
								) : (
									<p role="status" className="text-ink/50 text-center text-sm">
										Search is temporarily unavailable.
									</p>
								)}

								{results && results.length > 0 && (
									<ul>
										{results.map((result) => (
											<li key={result._id}>
												<a
													className="group flex gap-2 py-px"
													href={
														resolveUrl(result, { base: false }) +
														`#:~:text=${encodeURIComponent(term)}`
													}
												>
													<span className="line-clamp-1 grow group-hover:underline">
														{result.metadata.title}
													</span>

													<small className="technical text-accent/50 shrink-0 text-xs">
														{result._type === 'blog.post' ? 'Blog' : 'Page'}
													</small>
												</a>
											</li>
										))}
									</ul>
								)}

								<SearchGoogle query={term} scope={scope} path={path} />
							</>
						)}
					</div>
				</div>
			)}
		</search>
	)
}
