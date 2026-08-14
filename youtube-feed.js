/**
 * Dynamic Live YouTube Feed Fetcher for DanizTori (@Daniztori)
 * Channel ID: UC5smiFl0Mg0v7CSCcCDc60w
 * Channel URL: https://www.youtube.com/@Daniztori
 */

async function loadLatestYouTubeVideo() {
    const channelId = 'UC5smiFl0Mg0v7CSCcCDc60w';
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    
    const ytThumb = document.getElementById('ytVideoThumb');
    const ytTitle = document.getElementById('ytVideoTitle');
    const ytBadge = document.getElementById('ytVideoBadge');
    
    // Video specific targets (takes user directly to the VIDEO WATCH URL)
    const ytVideoBoxLink = document.getElementById('ytVideoBoxLink');
    const ytVideoTitleLink = document.getElementById('ytVideoTitleLink');
    const ytVideoPlayLink = document.getElementById('ytVideoPlayLink');
    const videoTargets = [ytVideoBoxLink, ytVideoTitleLink, ytVideoPlayLink].filter(Boolean);

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Network error');
        const data = await response.json();
        
        if (data.status === 'ok' && data.items && data.items.length > 0) {
            // Find first long-form video or latest item
            const latestVideo = data.items.find(item => !item.link.includes('/shorts/')) || data.items[0];
            
            if (latestVideo) {
                if (ytThumb) ytThumb.src = latestVideo.thumbnail || 'https://i3.ytimg.com/vi/2cOV0BSePQs/hqdefault.jpg';
                if (ytTitle) ytTitle.textContent = latestVideo.title;
                if (ytBadge) ytBadge.textContent = latestVideo.link.includes('/shorts/') ? '⚡ ریلز جدید' : '🔥 آخرین ولاگ منتشر شده';
                
                // Set all video-specific links directly to the YouTube video watch URL
                videoTargets.forEach(el => {
                    if (el.tagName === 'A') el.href = latestVideo.link;
                });
            }
        }
    } catch (err) {
        console.warn('Using default YouTube feed data:', err);
        // Fallback default video URL
        videoTargets.forEach(el => {
            if (el.tagName === 'A') el.href = 'https://www.youtube.com/watch?v=2cOV0BSePQs';
        });
    }
}

document.addEventListener('DOMContentLoaded', loadLatestYouTubeVideo);
