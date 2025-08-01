interface LinkPreview {
  title: string;
  description: string;
  image?: string;
  siteName?: string;
  isYouTube?: boolean;
  youtubeId?: string;
}

export function extractYouTubeId(url: string): string | null {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

export function getLinkPreview(url: string): LinkPreview {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
    // YouTube Preview
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
      const videoId = extractYouTubeId(url);
      if (videoId) {
        return {
          title: "Vídeo do YouTube",
          description: "Clique para assistir no YouTube",
          image: getYouTubeThumbnail(videoId),
          siteName: "YouTube",
          isYouTube: true,
          youtubeId: videoId
        };
      }
    }
    
    // Instagram Preview
    if (hostname.includes('instagram.com')) {
      return {
        title: "Post do Instagram",
        description: "Visualizar no Instagram",
        siteName: "Instagram"
      };
    }
    
    // Twitter/X Preview
    if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
      return {
        title: "Post do Twitter/X",
        description: "Visualizar no Twitter/X",
        siteName: "Twitter/X"
      };
    }
    
    // LinkedIn Preview
    if (hostname.includes('linkedin.com')) {
      return {
        title: "Post do LinkedIn",
        description: "Visualizar no LinkedIn",
        siteName: "LinkedIn"
      };
    }
    
    // GitHub Preview
    if (hostname.includes('github.com')) {
      const pathParts = urlObj.pathname.split('/').filter(p => p);
      if (pathParts.length >= 2) {
        return {
          title: `${pathParts[0]}/${pathParts[1]}`,
          description: "Repositório no GitHub",
          siteName: "GitHub"
        };
      }
    }
    
    // Generic Preview
    return {
      title: urlObj.hostname.replace('www.', ''),
      description: `Visitar ${urlObj.hostname}`,
      siteName: urlObj.hostname.replace('www.', '')
    };
    
  } catch (error) {
    return {
      title: "Link",
      description: "Clique para abrir",
      siteName: "Website"
    };
  }
}