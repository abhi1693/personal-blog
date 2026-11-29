import { fetchSanityLive } from '@/sanity/lib/fetch'
import { groq } from 'next-sanity'
import type { NextRequest } from 'next/server'

export async function GET({ nextUrl }: NextRequest) {
	const query = nextUrl.searchParams.get('query')?.trim()
	if (!query) return Response.json([])

	const scope = nextUrl.searchParams.get('scope') ?? 'all'
	const path = nextUrl.searchParams.get('path') ?? ''
	const results = await fetchSanityLive<Sanity.PageBase[]>({
		query: groq`*[
			(
				($scope == 'pages' && _type == 'page') ||
				($scope == 'path' && _type == 'page' &&
					metadata.slug.current match $path && metadata.slug.current != '404') ||
				($scope == 'blog posts' && _type == 'blog.post') ||
				(!($scope in ['pages', 'path', 'blog posts']) &&
					_type in ['page', 'blog.post'] && metadata.slug.current != '404')
			) &&
			defined(metadata.slug.current) &&
			[
				body[].children[].text,
				modules[].content[].children[].text,
				modules[].intro[].children[].text,
				title,
				metadata.title,
				metadata.description
			] match $searchTerm
		]{
			_id,
			_type,
			title,
			metadata
		}`,
		params: { searchTerm: `*${query}*`, scope, path },
		stega: false,
	})

	return Response.json(results, {
		headers: { 'Cache-Control': 'private, no-store' },
	})
}
