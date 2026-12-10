export interface PodcastItem {
  id: string | number;
  slug?: string;
  image: string;
  name?: string;      // optional guest/series name shown above the title (e.g. "ജോയ് മാത്യു")
  title: string;
  duration: string;   // e.g. "10 Minutes"
  author: string;     // e.g. "Guy Hawkins"
}

export const podcastFeatured: PodcastItem = {
  id: "f1",
  image: "/images/temp/news1.png",
  title: "ഡിജിറ്റൽ പ്രോജക്റ്റുകളും പ്രിന്റ് മീഡിയ ലേഔട്ടുകളും രൂപകൽപ്പന ചെയ്യുമ്പോൾ പേജിലെ സ്ഥലവിന്യാസവും അക്ഷരങ്ങളുടെ വ്യക്തതയും",
  duration: "10 Minutes",
  author: "Guy Hawkins",
};

export const podcastList: PodcastItem[] = [
  {
    id: 1,
    image: "/images/temp/news2.png",
    name: "ജോയ് മാത്യു",
    title: "രവീന്ദ്രൻ ചലച്ചിത്ര അക്കാദമി ചെയർമാൻ; പരിഹാസിച്ചവരോട് മറുപടിയുമായി ജോയ് മാത്യു",
    duration: "10 Minutes",
    author: "Guy Hawkins",
  },
  {
    id: 2,
    image: "/images/temp/news1.png",
    name: "മഞ്ജു വാര്യർ...",
    title: "“ഇത് എന്റെ ആരോഗ്യം, എന്റെ സന്തോഷം” മഞ്ജു വാര്യർ...",
    duration: "10 Minutes",
    author: "Guy Hawkins",
  },
  {
    id: 3,
    image: "/images/temp/news2.png",
    title: "ഡിജിറ്റൽ പ്രോജക്റ്റുകളും പ്രിന്റ് മീഡിയ ലേഔട്ടുകളും രൂപകൽപ്പന ചെയ്യുമ്പോൾ പേജിലെ സ്ഥലവിന്യാസവും അക്ഷരങ്ങളുടെ വ്യക്തതയും",
    duration: "10 Minutes",
    author: "Guy Hawkins",
  },
  {
    id: 4,
    image: "/images/temp/news1.png",
    title: "ഡിജിറ്റൽ പ്രോജക്റ്റുകളും പ്രിന്റ് മീഡിയ ലേഔട്ടുകളും രൂപകൽപ്പന ചെയ്യുമ്പോൾ പേജിലെ സ്ഥലവിന്യാസവും അക്ഷരങ്ങളുടെ വ്യക്തതയും",
    duration: "10 Minutes",
    author: "Guy Hawkins",
  },
];