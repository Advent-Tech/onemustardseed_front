import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Play, Music } from "lucide-react";
import applePodcastsLogo from "@/assets/logo/Apple Podcasts.png";
import spotifyLogo from "@/assets/logo/Spotify.png";
import youtubeMusicLogo from "@/assets/logo/YouTube Music.png";
import logoImg from "@/assets/logo2/image1.png";
import musicHeader from "@/assets/oms/music-header.webp";
import musicDonate from "@/assets/oms/music-donate.webp";
import { Equalizer, FloatingNotes } from "@/components/oms/Equalizer";
import albumDeborah from "@/assets/oms/album-deborah.webp";
import albumAbraham from "@/assets/oms/album-abraham.webp";
import albumSamuel from "@/assets/oms/album-samuel.webp";
import albumAbigail from "@/assets/oms/album-abigail.webp";
import albumZacchaeus from "@/assets/oms/album-zacchaeus.webp";
import albumTitus from "@/assets/oms/album-titus.webp";
import albumJoshua from "@/assets/oms/album-joshua.webp";

/** Album art supplied by the client. Used until an album has its own cover uploaded in Admin → Music. */
const BUNDLED_COVERS: Record<string, string> = { deborah: albumDeborah, abraham: albumAbraham, samuel: albumSamuel, abigail: albumAbigail, zacchaeus: albumZacchaeus, titus: albumTitus, joshua: albumJoshua };
const coverFor = (title: string, cover?: string) => (cover && !/unsplash\.com/.test(cover) ? cover : BUNDLED_COVERS[title.trim().toLowerCase()] || cover || "");
import { Reveal } from "@/components/oms/Reveal";
import { GivingBanner } from "@/components/oms/GivingBanner";
import { API_URL, mediaUrl } from "@/lib/api";

export const Route = createFileRoute("/music/")({
  component: MusicPage,
});

const DEFAULT_ALBUMS = [
  { id: "1", title: "Deborah", cover: coverFor("Deborah"), description: "The courageous story of Deborah, brought to life through dynamic beats and uplifting melodies.", songs: Array.from({length: 10}, (_, i) => ({ id: `deb-${i}`, title: `Song of Deborah Track ${i+1}`, duration: "3:45" })) },
  { id: "2", title: "Abraham", cover: coverFor("Abraham"), description: "Follow the father of faith on his incredible journey, with songs that inspire trust and obedience.", songs: Array.from({length: 12}, (_, i) => ({ id: `abr-${i}`, title: `Journey to the Promise Track ${i+1}`, duration: "4:10" })) },
  { id: "3", title: "Samuel", cover: coverFor("Samuel"), description: "Hear the call of Samuel in this beautiful collection of worship and listening to God's voice.", songs: Array.from({length: 9}, (_, i) => ({ id: `sam-${i}`, title: `Here I Am Track ${i+1}`, duration: "2:55" })) },
  { id: "4", title: "Abigail", cover: coverFor("Abigail"), description: "A musical exploration of wisdom, peace, and stepping in to do what is right.", songs: Array.from({length: 8}, (_, i) => ({ id: `abi-${i}`, title: `Wisdom and Peace Track ${i+1}`, duration: "3:20" })) },
  { id: "5", title: "Zacchaeus", cover: coverFor("Zacchaeus"), description: "Come down from the tree and dance to the story of a changed heart and grace.", songs: Array.from({length: 14}, (_, i) => ({ id: `zac-${i}`, title: `Come Down Track ${i+1}`, duration: "3:15" })) },
  { id: "6", title: "Titus", cover: coverFor("Titus"), description: "Sound doctrine made fun! Catchy tunes that teach foundational truths to young minds.", songs: Array.from({length: 11}, (_, i) => ({ id: `tit-${i}`, title: `Sound Doctrine Track ${i+1}`, duration: "4:00" })) },
  { id: "7", title: "Joshua", cover: coverFor("Joshua"), description: "Be strong and courageous with anthems of victory, marching, and crossing over into the promise.", songs: Array.from({length: 10}, (_, i) => ({ id: `jos-${i}`, title: `Be Strong Track ${i+1}`, duration: "3:50" })) },
];

const PLATFORMS = [
  { name: "Apple Music", url: "https://music.apple.com", icon: applePodcastsLogo, color: "hover:bg-[#fa243c] hover:text-white" },
  { name: "Spotify", url: "https://spotify.com", icon: spotifyLogo, color: "hover:bg-[#1ed760] hover:text-black" },
  { name: "YouTube Music", url: "https://music.youtube.com", icon: youtubeMusicLogo, color: "hover:bg-[#ff0000] hover:text-white" },
];

function MusicPage() {
  const [albums, setAlbums] = useState(DEFAULT_ALBUMS);

  useEffect(() => {
    fetch(`${API_URL}/albums`)
      .then(r => r.json())
      .then(d => {
        if (d.success && Array.isArray(d.data) && d.data.length > 0) {
          setAlbums(d.data.map((a: any) => ({
            id: a._id || a.id,
            title: a.title,
            cover: a.cover || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=800&fit=crop",
            description: a.description || "",
            songs: a.songs || []
          })));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="theme-music bg-background min-h-screen flex flex-col">
      <main className="flex-grow pt-24">
        {/* Music Hero (Matching Podcast Hero Style) */}
        <section className="relative isolate overflow-hidden bg-forest-night py-28 pb-44 text-cream sm:py-36 sm:pb-52">
          <img src={musicHeader} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-left" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-l from-[#1b0c33] via-[#1b0c33]/80 to-[#1b0c33]/0 lg:via-[#1b0c33]/60" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_90%_100%,rgba(255,77,141,0.35),transparent_55%)]" />
          <FloatingNotes className="text-[#ffc93c]/80" />
          <Equalizer bars={64} colors={["#ff4d8d", "#ffc93c", "#2dd4bf"]} className="absolute inset-x-0 bottom-0 z-0 h-28 px-4 opacity-80 sm:h-36" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
            <div className="hidden lg:block" aria-hidden />
            <div className="animate-fade-up text-center lg:text-right">
              <img src={logoImg} alt="Kids' Bible Beats Logo" className="mx-auto h-auto w-full max-w-sm object-contain drop-shadow-2xl lg:ml-auto lg:mr-0" />
              <span className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold">
                <Music className="h-3 w-3" /> Kids' Bible Beats
              </span>
              <h1 className="mt-4 text-4xl font-bold leading-none tracking-tight sm:text-6xl">Welcome to Kids’ Bible Beats!</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/85 lg:ml-auto">
                Each album is packed with original music about a Bible character, helping kids learn their story through fresh lyrics, dynamic beats, and uplifting melodies that point hearts
              </p>
            </div>
          </div>
        </section>

        {/* Albums Grid (Matching Explore Seasons) */}
        <section className="py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div>
                <h2 className="text-4xl font-medium text-foreground">Explore <span className="italic text-primary">Albums</span></h2>
                <p className="mt-4 text-muted-foreground text-[18px]">Music That Gets Kids Singing, Moving, and Loving God!</p>
              </div>
              <div className="flex gap-2">
                <span className="px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">{albums.length} Albums Total</span>
              </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {albums.map((album, index) => (
                <Reveal key={album.id} delay={(index % 3) * 90}>
                <Link
                  to="/music/$albumId"
                  params={{ albumId: album.id }}
                  className="group cursor-pointer block"
                >
                  <div className="relative overflow-hidden rounded-3xl aspect-square bg-muted">
                    <img src={mediaUrl(album.cover)} alt={album.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute bottom-8 left-8 right-8">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gold/90 mb-2">Album {index + 1} • {album.songs.length} Tracks</p>
                      <h3 className="text-2xl font-medium text-cream group-hover:text-gold transition-colors">{album.title}</h3>
                      <p className="mt-3 text-sm text-cream/70 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">{album.description}</p>
                    </div>
                    {/* Play Button Overlay */}
                    <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity duration-300 opacity-0 group-hover:opacity-100`}>
                      <div className="w-16 h-16 rounded-full bg-gold text-gold-foreground flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        <Play className="w-6 h-6 ml-1 fill-current" />
                      </div>
                    </div>
                  </div>
                </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <GivingBanner compact image={musicDonate} />

      </main>
    </div>
  );
}
