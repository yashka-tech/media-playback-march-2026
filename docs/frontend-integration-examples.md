# Frontend Integration Guide for Media Playback

## Overview

The media streaming endpoint supports HTTP Range requests, making it compatible with HTML5 video players and modern browsers.

## API Endpoints

### Public Endpoints (No Authentication Required)

**Public Streaming URL:**

```
GET /api/v1/public/media/{mediaId}/stream
```

**Public File URL:**

```
GET /api/v1/public/media/{mediaId}/file
```

**Optional Headers (for video seeking):**

```
Range: bytes=0-1024
```

> **Note:** Public endpoints only serve published media. Unpublished media will return 403 Forbidden.

### Authenticated Endpoints

**Streaming URL (requires authentication):**

```
GET /api/v1/media/{mediaId}/stream
Headers: Authorization: Bearer {your-jwt-token}
```

**File URL (requires authentication):**

```
GET /api/v1/media/{mediaId}/file
Headers: Authorization: Bearer {your-jwt-token}
```

## Frontend Implementation Examples

### 1. HTML5 Video Player (React/Next.js)

```tsx
import { useState, useEffect } from 'react';

interface VideoPlayerProps {
  mediaId: string;
  token: string;
}

function VideoPlayer({ mediaId }: { mediaId: string }) {
  // Public endpoint - no token needed!
  const streamUrl = `http://localhost:3000/api/v1/public/media/${mediaId}/file`;

  return (
    <video
      controls
      src={streamUrl}
      style={{ width: '100%', maxWidth: '800px' }}
    >
      Your browser does not support the video tag.
    </video>
  );
}

// Alternative: If you need to use the stream endpoint
function VideoPlayerWithStream({ mediaId }: { mediaId: string }) {
  const [videoUrl, setVideoUrl] = useState<string>('');

  useEffect(() => {
    // Construct the public streaming URL (no authentication required)
    const streamUrl = `http://localhost:3000/api/v1/public/media/${mediaId}/stream`;

    // Fetch and create a blob URL
    fetch(streamUrl)
      .then((response) => response.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      })
      .catch((error) => console.error('Error loading video:', error));

    // Cleanup
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [mediaId]);

  return (
    <video controls src={videoUrl} style={{ width: '100%', maxWidth: '800px' }}>
      Your browser does not support the video tag.
    </video>
  );
}
```

### 2. HTML5 Video Player with Range Support (Better for Large Videos)

For better performance with large videos and seeking support, use a MediaSource or fetch with Range headers:

```tsx
import { useRef, useEffect } from 'react';

interface VideoPlayerProps {
  mediaId: string;
}

function VideoPlayerWithRange({ mediaId }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Public endpoint - no authentication needed!
    // Browsers will automatically handle Range requests for seeking
    const streamUrl = `http://localhost:3000/api/v1/public/media/${mediaId}/file`;
    video.src = streamUrl;
  }, [mediaId]);

  return (
    <video ref={videoRef} controls style={{ width: '100%', maxWidth: '800px' }}>
      Your browser does not support the video tag.
    </video>
  );
}
```

### 3. Using Axios/Fetch with Authentication Proxy

Since HTML5 video doesn't support custom headers, you have a few options:

#### Option A: Backend Proxy Endpoint (Recommended)

Create a proxy endpoint that accepts token as query parameter (for video streaming only):

```typescript
// Backend: Add a new endpoint in media.controller.ts
@Get(':id/stream-public')
async streamPublic(
  @Param('id') id: string,
  @Query('token') token: string,
  @Headers('range') range: string | undefined,
  @Res() res: Response,
) {
  // Validate token and get user
  const user = await this.validateToken(token);
  return this.mediaService.streamMedia(id, user, range, res);
}
```

Then in frontend:

```tsx
function VideoPlayer({ mediaId, token }: VideoPlayerProps) {
  const streamUrl = `http://localhost:3000/api/v1/media/${mediaId}/stream-public?token=${token}`;

  return (
    <video
      controls
      src={streamUrl}
      style={{ width: '100%', maxWidth: '800px' }}
    >
      Your browser does not support the video tag.
    </video>
  );
}
```

#### Option B: Use Service Worker (Advanced)

Use a service worker to intercept video requests and add authentication headers.

### 4. Vanilla JavaScript Example

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Video Player</title>
  </head>
  <body>
    <video id="videoPlayer" controls width="800"></video>

    <script>
      const mediaId = 'your-media-id';
      const video = document.getElementById('videoPlayer');

      // Simple: Use public endpoint directly - no authentication needed!
      video.src = `http://localhost:3000/api/v1/public/media/${mediaId}/file`;

      // Alternative: Using fetch to create blob URL (if needed)
      // fetch(`http://localhost:3000/api/v1/public/media/${mediaId}/stream`)
      //   .then((response) => response.blob())
      //   .then((blob) => {
      //     const url = URL.createObjectURL(blob);
      //     video.src = url;
      //   })
      //   .catch((error) => console.error('Error:', error));
    </script>
  </body>
</html>
```

### 5. React Hook for Media Streaming (Public Endpoint)

```tsx
import { useState, useEffect } from 'react';

function useMediaStream(mediaId: string | null) {
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!mediaId) {
      setStreamUrl(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Public endpoint - no authentication needed!
    const streamUrl = `http://localhost:3000/api/v1/public/media/${mediaId}/file`;

    // For direct video src, just use the URL
    setStreamUrl(streamUrl);
    setLoading(false);

    // Alternative: If you need to use blob URL
    // fetch(streamUrl)
    //   .then((response) => {
    //     if (!response.ok) {
    //       throw new Error(`HTTP error! status: ${response.status}`);
    //     }
    //     return response.blob();
    //   })
    //   .then((blob) => {
    //     const url = URL.createObjectURL(blob);
    //     setStreamUrl(url);
    //     setLoading(false);
    //   })
    //   .catch((err) => {
    //     setError(err);
    //     setLoading(false);
    // });

    return () => {
      // Cleanup if using blob URL
      // if (streamUrl && streamUrl.startsWith('blob:')) {
      //   URL.revokeObjectURL(streamUrl);
      // }
    };
  }, [mediaId]);

  return { streamUrl, loading, error };
}

// Usage - No token needed!
function MediaPlayer({ mediaId }: { mediaId: string }) {
  const { streamUrl, loading, error } = useMediaStream(mediaId);

  if (loading) return <div>Loading video...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!streamUrl) return null;

  return (
    <video
      controls
      src={streamUrl}
      style={{ width: '100%', maxWidth: '800px' }}
    >
      Your browser does not support the video tag.
    </video>
  );
}
```

## Important Notes

1. **Public Endpoints**: The public endpoints (`/api/v1/public/media/{id}/stream` and `/api/v1/public/media/{id}/file`) don't require authentication, making them perfect for HTML5 video players. They only serve published media.

2. **Range Requests**: The backend supports HTTP Range requests (206 Partial Content), which enables:
   - Video seeking without downloading the entire file
   - Progressive loading
   - Better performance for large videos

3. **CORS**: CORS is already enabled in the backend (`main.ts`), so you can use these endpoints from any frontend domain.

4. **Security**:
   - Public endpoints only serve published media
   - Unpublished media returns 403 Forbidden
   - For additional security, consider:
     - Using HTTPS in production
     - Implementing rate limiting
     - Adding CDN caching

## Recommended Approach

**Use the public `/file` endpoint** for the simplest implementation:

```tsx
// Simplest possible implementation
<video
  src={`http://localhost:3000/api/v1/public/media/${mediaId}/file`}
  controls
/>
```

This provides:

- ✅ Native HTML5 video player support
- ✅ Range request support (seeking)
- ✅ No authentication needed
- ✅ Better performance
- ✅ Simplest frontend code
