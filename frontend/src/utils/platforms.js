export const PLATFORMS = {
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    domainRegex: /tiktok\.com|vt\.tiktok\.com|vm\.tiktok\.com/i,
    color: '#000000',
    bgCard: '#FFFFFF',
    accentColor: '#00D1FF',
    badge: 'NO WM',
    badgeBg: '#FFDE00',
    icon: 'music',
    description: 'Download Video VT tanpa watermark dan audio MP3 kualitas jernih!',
    supported: ['MP4 HD (No Watermark)', 'MP4 Original', 'MP3 Audio 320kbps', 'Cover HD'],
    sampleUrl: 'https://www.tiktok.com/@tiktok/video/7345678901234567890',
    sampleData: {
      title: 'POV: Ketika codingan lu langsung jalan tanpa bug pas pertama kali deploy 🚀🔥 #developer #humor #react #vibes',
      author: '@coding_nusantara',
      authorName: 'Coding Santuy 💻',
      authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      duration: '00:45',
      likes: '342.8K',
      comments: '4.2K',
      shares: '18.9K',
      coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    }
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    domainRegex: /instagram\.com|instagr\.am/i,
    color: '#E1306C',
    bgCard: '#FFE5E5',
    accentColor: '#FF5C5C',
    badge: 'REELS / POST',
    badgeBg: '#FF5C5C',
    icon: 'camera',
    description: 'Unduh Reels, Post Carousel, Story, dan Audio IG dengan resolusi maksimal.',
    supported: ['Reels MP4 1080p', 'Post Photo HD', 'Carousel ZIP', 'Audio MP3'],
    sampleUrl: 'https://www.instagram.com/reel/C89abcdef12/',
    sampleData: {
      title: 'Cinematic Sunset di Labuan Bajo ✨🌊 Jangan lupa share ke teman trip kamu! #travel #indonesia #labuanbajo',
      author: '@indonesia_traveler',
      authorName: 'Jelajah Nusantara 🇮🇩',
      authorAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80',
      duration: '00:30',
      likes: '128.4K',
      comments: '1.8K',
      shares: '25.1K',
      coverUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    }
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    domainRegex: /youtube\.com|youtu\.be/i,
    color: '#FF0000',
    bgCard: '#FFF0E5',
    accentColor: '#FFDE00',
    badge: '4K / SHORTS',
    badgeBg: '#00D1FF',
    icon: 'play',
    description: 'Sikat video Shorts, video panjang hingga 4K UHD, dan konversi ke MP3 instan.',
    supported: ['MP4 1080p 60FPS', 'MP4 720p HD', 'MP4 4K Ultra', 'Audio MP3 HQ (320kbps)'],
    sampleUrl: 'https://youtube.com/shorts/dQw4w9WgXcQ',
    sampleData: {
      title: 'Tutorial Bikin Web Neobrutalisme Keren & Interaktif Dalam 10 Menit! (React + Tailwind)',
      author: 'Januarc Academy',
      authorName: 'Januarc Tech Lab ⚡',
      authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      duration: '12:45',
      likes: '56.2K',
      comments: '2.1K',
      shares: '12.0K',
      coverUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    }
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    domainRegex: /facebook\.com|fb\.watch|fb\.com/i,
    color: '#1877F2',
    bgCard: '#E5F0FF',
    accentColor: '#1877F2',
    badge: 'HD 1080P',
    badgeBg: '#FF5C5C',
    icon: 'thumbs-up',
    description: 'Download video FB Watch, FB Reels, dan Video Grup publik dengan kualitas HD.',
    supported: ['MP4 HD 1080p', 'MP4 SD 480p', 'Audio Only MP3'],
    sampleUrl: 'https://www.facebook.com/watch/?v=123456789098765',
    sampleData: {
      title: 'Momen Lucu Kucing Oyen Menyelamatkan Tuannya Dari Kecoak Terbang! 😂',
      author: 'Pecinta Kucing ID',
      authorName: 'Komunitas Kucing Indonesia 🐱',
      authorAvatar: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=120&auto=format&fit=crop&q=80',
      duration: '01:15',
      likes: '95.6K',
      comments: '3.4K',
      shares: '44.8K',
      coverUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    }
  },
  pinterest: {
    id: 'pinterest',
    name: 'Pinterest',
    domainRegex: /pinterest\.com|pin\.it/i,
    color: '#E60023',
    bgCard: '#FFE5EC',
    accentColor: '#FF5C5C',
    badge: 'GIF / MP4',
    badgeBg: '#00D1FF',
    icon: 'pin',
    description: 'Simpan video ide kreatif, video resep, animasi GIF, dan video estetika.',
    supported: ['MP4 Original HD', 'GIF Animation', 'High-Res Image Pin'],
    sampleUrl: 'https://pin.it/7x9AbCdEf',
    sampleData: {
      title: 'Aesthetic Modern Room Setup & Ambient Lighting Inspiration 💡✨',
      author: 'RoomVibes Studio',
      authorName: 'Aesthetic Decors 🌿',
      authorAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80',
      duration: '00:20',
      likes: '89.1K',
      comments: '920',
      shares: '31.4K',
      coverUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    }
  },
  twitter: {
    id: 'twitter',
    name: 'Twitter / X',
    domainRegex: /twitter\.com|x\.com/i,
    color: '#000000',
    bgCard: '#F0F0F0',
    accentColor: '#00D1FF',
    badge: 'HD / GIF',
    badgeBg: '#FFDE00',
    icon: 'twitter',
    description: 'Download video viral X (Twitter) dan GIF langsung ke galeri kamu.',
    supported: ['MP4 1080p HD', 'MP4 720p', 'Animated GIF'],
    sampleUrl: 'https://x.com/tech_insider/status/1789234567890123456',
    sampleData: {
      title: 'Robot AI Masa Depan Ini Baru Saja Pecahkan Rekor Parkour! Gila banget gerakannya 🤖⚡',
      author: '@tech_insider',
      authorName: 'Tech Updates Daily 🌐',
      authorAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=120&auto=format&fit=crop&q=80',
      duration: '00:38',
      likes: '210.5K',
      comments: '8.4K',
      shares: '67.2K',
      coverUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    }
  },
  threads: {
    id: 'threads',
    name: 'Threads',
    domainRegex: /threads\.(net|com)/i,
    color: '#000000',
    bgCard: '#E8F5E9',
    accentColor: '#00E599',
    badge: '1080P',
    badgeBg: '#00E599',
    icon: 'at-sign',
    description: 'Download video dan klip obrolan dari Threads Instagram dengan mudah.',
    supported: ['MP4 Full HD', 'Original Audio'],
    sampleUrl: 'https://www.threads.net/@creator/post/C99xyz8877',
    sampleData: {
      title: 'POV: Kopi pertama di hari Senin pagi setelah begadang marathon project. Siapa relate? ☕😴',
      author: '@coffee_lover',
      authorName: 'Coffee & Chill ☕',
      authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      duration: '00:25',
      likes: '45.1K',
      comments: '1.2K',
      shares: '9.4K',
      coverUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    }
  }
};

export function detectPlatform(url) {
  if (!url || typeof url !== 'string') return null;
  const cleanUrl = url.trim();
  for (const key in PLATFORMS) {
    if (PLATFORMS[key].domainRegex.test(cleanUrl)) {
      return PLATFORMS[key];
    }
  }
  return null;
}

export function parseVideoDetails(url, chosenPlatform = null) {
  const platform = chosenPlatform || detectPlatform(url) || PLATFORMS.tiktok;
  const sample = platform.sampleData;

  const formats = [
    {
      id: 'mp4-hd',
      label: 'MP4 1080p (Full HD)',
      quality: '1080p',
      size: '28.4 MB',
      type: 'video',
      badge: 'TERBAIK',
      badgeColor: 'bg-[#FFDE00] text-black',
      url: sample.videoUrl,
      ext: 'mp4'
    },
    {
      id: 'mp4-nowm',
      label: 'MP4 Tanpa Watermark',
      quality: '720p HD',
      size: '18.2 MB',
      type: 'video',
      badge: 'NO WM',
      badgeColor: 'bg-[#00D1FF] text-black',
      url: sample.videoUrl,
      ext: 'mp4'
    },
    {
      id: 'mp4-sd',
      label: 'MP4 Hemat Kuota (SD)',
      quality: '480p SD',
      size: '8.7 MB',
      type: 'video',
      badge: 'HEMAT',
      badgeColor: 'bg-white text-black',
      url: sample.videoUrl,
      ext: 'mp4'
    },
    {
      id: 'mp3-hq',
      label: 'Audio MP3 HQ (320kbps)',
      quality: '320kbps',
      size: '4.5 MB',
      type: 'audio',
      badge: 'AUDIO ONLY',
      badgeColor: 'bg-[#FF5C5C] text-white',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      ext: 'mp3'
    },
    {
      id: 'cover-img',
      label: 'Thumbnail / Cover HD',
      quality: '1920x1080',
      size: '1.2 MB',
      type: 'image',
      badge: 'GAMBAR',
      badgeColor: 'bg-[#A855F7] text-white',
      url: sample.coverUrl,
      ext: 'jpg'
    }
  ];

  return {
    id: 'sikat-' + Math.random().toString(36).substring(2, 9),
    platform: platform.id,
    platformName: platform.name,
    platformColor: platform.color,
    platformBg: platform.bgCard,
    platformAccent: platform.accentColor,
    url: url || platform.sampleUrl,
    title: sample.title,
    author: sample.author,
    authorName: sample.authorName,
    authorAvatar: sample.authorAvatar,
    duration: sample.duration,
    likes: sample.likes,
    comments: sample.comments,
    shares: sample.shares,
    coverUrl: sample.coverUrl,
    videoUrl: sample.videoUrl,
    formats: formats,
    createdAt: new Date().toISOString()
  };
}
