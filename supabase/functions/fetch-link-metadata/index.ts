import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { corsHeaders } from '../_shared/cors.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { url } = await req.json()
    
    if (!url) {
      return new Response(
        JSON.stringify({ error: 'URL é obrigatória' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Fetch the webpage
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const html = await response.text()
    
    // Extract meta tags using regex (since we can't use cheerio in Deno edge functions easily)
    const extractMeta = (property: string, content: string): string | null => {
      const patterns = [
        new RegExp(`<meta\\s+property=["']${property}["']\\s+content=["']([^"']+)["']`, 'i'),
        new RegExp(`<meta\\s+content=["']([^"']+)["']\\s+property=["']${property}["']`, 'i'),
        new RegExp(`<meta\\s+name=["']${property}["']\\s+content=["']([^"']+)["']`, 'i'),
        new RegExp(`<meta\\s+content=["']([^"']+)["']\\s+name=["']${property}["']`, 'i')
      ]
      
      for (const pattern of patterns) {
        const match = content.match(pattern)
        if (match) return match[1]
      }
      return null
    }

    // Extract title from <title> tag if og:title not found
    const extractTitle = (content: string): string | null => {
      const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/i)
      return titleMatch ? titleMatch[1].trim() : null
    }

    // Extract YouTube video info
    const extractYouTubeInfo = (url: string, content: string) => {
      const videoIdMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)
      
      if (videoIdMatch) {
        const videoId = videoIdMatch[1]
        
        // Multiple patterns to extract YouTube video title and description
        const titlePatterns = [
          /"title":"([^"]+)"/i,
          /"videoDetails":[^}]*"title":"([^"]+)"/i,
          /property="og:title" content="([^"]+)"/i,
          /name="title" content="([^"]+)"/i,
          /<title[^>]*>([^<]+)<\/title>/i,
          /"playerMicroformatRenderer":[^}]*"title":[^}]*"simpleText":"([^"]+)"/i
        ]
        
        const descriptionPatterns = [
          /"shortDescription":"([^"]+)"/i,
          /"videoDetails":[^}]*"shortDescription":"([^"]+)"/i,
          /property="og:description" content="([^"]+)"/i,
          /name="description" content="([^"]+)"/i,
          /"playerMicroformatRenderer":[^}]*"description":[^}]*"simpleText":"([^"]+)"/i
        ]
        
        let title = 'Vídeo do YouTube'
        let description = 'Clique para assistir no YouTube'
        
        // Try to extract title
        for (const pattern of titlePatterns) {
          const match = content.match(pattern)
          if (match && match[1] && match[1].trim()) {
            title = match[1]
              .replace(/\\u0026/g, '&')
              .replace(/\\"/g, '"')
              .replace(/\\/g, '')
              .replace(/ - YouTube$/, '')
              .trim()
            break
          }
        }
        
        // Try to extract description
        for (const pattern of descriptionPatterns) {
          const match = content.match(pattern)
          if (match && match[1] && match[1].trim()) {
            description = match[1]
              .replace(/\\u0026/g, '&')
              .replace(/\\"/g, '"')
              .replace(/\\/g, '')
              .substring(0, 200) + (match[1].length > 200 ? '...' : '')
            break
          }
        }

        return {
          isYouTube: true,
          youtubeId: videoId,
          image: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          title: title,
          description: description,
          siteName: 'YouTube'
        }
      }
      
      return null
    }

    // Check if it's a YouTube URL first
    const hostname = new URL(url).hostname.toLowerCase()
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
      const youtubeInfo = extractYouTubeInfo(url, html)
      if (youtubeInfo) {
        return new Response(
          JSON.stringify(youtubeInfo),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    // Extract general metadata
    const metadata = {
      title: extractMeta('og:title', html) || extractMeta('twitter:title', html) || extractTitle(html) || '',
      description: extractMeta('og:description', html) || extractMeta('twitter:description', html) || extractMeta('description', html) || '',
      image: extractMeta('og:image', html) || extractMeta('twitter:image', html) || '',
      siteName: extractMeta('og:site_name', html) || hostname,
      isYouTube: false
    }

    // Fallback for specific platforms
    if (hostname.includes('instagram.com')) {
      metadata.title = metadata.title || 'Post do Instagram'
      metadata.description = metadata.description || 'Visualizar no Instagram'
      metadata.siteName = 'Instagram'
    } else if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
      metadata.title = metadata.title || 'Post do Twitter/X'
      metadata.description = metadata.description || 'Visualizar no Twitter/X'
      metadata.siteName = 'Twitter/X'
    } else if (hostname.includes('linkedin.com')) {
      metadata.title = metadata.title || 'Post do LinkedIn'
      metadata.description = metadata.description || 'Visualizar no LinkedIn'
      metadata.siteName = 'LinkedIn'
    } else if (hostname.includes('github.com')) {
      const pathParts = new URL(url).pathname.split('/').filter(p => p)
      if (pathParts.length >= 2) {
        metadata.title = metadata.title || `${pathParts[0]}/${pathParts[1]}`
        metadata.description = metadata.description || 'Repositório no GitHub'
        metadata.siteName = 'GitHub'
      }
    }

    // Generic fallback
    if (!metadata.title) {
      metadata.title = hostname.replace('www.', '')
      metadata.description = `Visitar ${hostname}`
      metadata.siteName = hostname.replace('www.', '')
    }

    return new Response(
      JSON.stringify(metadata),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error fetching metadata:', error)
    
    return new Response(
      JSON.stringify({ 
        error: 'Erro ao buscar metadados',
        title: 'Link',
        description: 'Clique para abrir',
        siteName: 'Website',
        image: '',
        isYouTube: false
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})