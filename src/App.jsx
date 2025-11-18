import { useState } from "react";
import './App.css'

function App() {
  const [post, setPost] = useState(null);

async function testRedditCall() {
  const url = "/api/reddit/r/earthporn/hot.json?limit=100";

  try {
    const res = await fetch(url);
    console.log("Response status:", res);
    const data = await res.json();

    // 1. Get children and map to posts
    const children = data?.data?.children ?? [];
    console.log("Number of posts:", children.length);

    const posts = children
      .map((c) => c.data)
      .filter(Boolean); 

    // 2. Filter to image posts only
    const imagePosts = posts.filter((p) => {
      const url = String(p.url || "").toLowerCase();
      const isImageHint = p.post_hint === "image";
      const isImageExt =
        url.endsWith(".jpg") ||
        url.endsWith(".jpeg") ||
        url.endsWith(".png") ||
        url.endsWith(".gif");
      return isImageHint || isImageExt;
    });

    console.log("Image posts:", imagePosts.length);

    if (imagePosts.length === 0) {
      console.log("No image posts found");
      return;
    }

    // 3. Pick a random image post
    const randomIndex = Math.floor(Math.random() * imagePosts.length);
    const randomPost = imagePosts[randomIndex];

    console.log("Random post title:", randomPost.title);
    console.log("Random post url:", randomPost.url);

    // 4. Save it into state for rendering
    setPost({
      title: randomPost.title,
      imageUrl: randomPost.url,
      postUrl: `https://www.reddit.com${randomPost.permalink}`,
      author: randomPost.author,
      subreddit: randomPost.subreddit,
      nsfw: randomPost.over_18,
    });
  } catch (err) {
    console.error("Error calling Reddit via Vite proxy:", err);
  }
}

return (
  <div style={{ padding: "2rem" }}>
    <h1>Random Earth Image</h1>

    <button onClick={testRedditCall}>Get random image</button>

    
    {post && (
      <div style={{ marginTop: "2rem", maxWidth: 800 }}>
        <h2>{post.title}</h2>
        {post.nsfw && (
          <p style={{ color: "orange" }}>⚠️ Marked NSFW on Reddit</p>
        )}
        <img
          src={post.imageUrl}
          alt={post.title}
          style={{ maxWidth: "100%", borderRadius: "8px" }}
        />
        <p style={{ marginTop: "0.5rem" }}>
          by <strong>{post.author}</strong> in{" "}
          <strong>r/{post.subreddit}</strong>
        </p>
        <p>
          <a href={post.postUrl} target="_blank" rel="noreferrer">
            View on Reddit
          </a>
        </p>
      </div>
    )}
  </div>
);
}

export default App;
