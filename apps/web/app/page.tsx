"use client";

import { useState } from "react";
import { apiCall } from "../lib/api";
import type { Community, CommunityPost, UserProfile } from "@comm-app/shared-types";

interface CreatedCommunityResponse {
  community: Community;
}

export default function HomePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [activeCommunityId, setActiveCommunityId] = useState<string>("");
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [error, setError] = useState<string>("");

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [communityName, setCommunityName] = useState("");
  const [communitySlug, setCommunitySlug] = useState("");
  const [communityDescription, setCommunityDescription] = useState("");
  const [postText, setPostText] = useState("");
  const [gifUrl, setGifUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoDuration, setVideoDuration] = useState("30");

  const loadCommunities = async () => {
    const all = await apiCall<Community[]>("/communities");
    setCommunities(all);
  };

  const loadPosts = async (communityId: string) => {
    const communityPosts = await apiCall<CommunityPost[]>(
      `/posts/community/${communityId}`
    );
    setPosts(communityPosts);
  };

  const onSignup = async () => {
    try {
      setError("");
      const created = await apiCall<UserProfile>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, username })
      });
      setUser(created);
      await loadCommunities();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onCreateCommunity = async () => {
    if (!user) return;
    try {
      setError("");
      await apiCall<CreatedCommunityResponse>("/communities", {
        method: "POST",
        body: JSON.stringify({
          ownerId: user.id,
          name: communityName,
          slug: communitySlug,
          description: communityDescription
        })
      });
      await loadCommunities();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onJoinCommunity = async () => {
    if (!user || !activeCommunityId) return;
    try {
      setError("");
      await apiCall(`/communities/${activeCommunityId}/join`, {
        method: "POST",
        body: JSON.stringify({ userId: user.id })
      });
      await loadPosts(activeCommunityId);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onCreatePost = async () => {
    if (!user || !activeCommunityId) return;
    try {
      setError("");
      const media =
        videoUrl.trim().length > 0
          ? { id: "video-1", kind: "video" as const, url: videoUrl, durationSeconds: Number(videoDuration) }
          : gifUrl.trim().length > 0
            ? { id: "gif-1", kind: "gif" as const, url: gifUrl }
            : undefined;
      await apiCall("/posts", {
        method: "POST",
        body: JSON.stringify({
          authorId: user.id,
          communityId: activeCommunityId,
          content: postText,
          media
        })
      });
      setPostText("");
      setGifUrl("");
      setVideoUrl("");
      await loadPosts(activeCommunityId);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <main>
      <h1>Comm - Community Only</h1>
      <p>Users must join a community before they can post.</p>
      {error && <p style={{ color: "#ff7f7f" }}>{error}</p>}

      {!user && (
        <section className="card">
          <h2>Create Account</h2>
          <input placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <input
            placeholder="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <button onClick={onSignup}>Create Profile</button>
        </section>
      )}

      {user && (
        <>
          <section className="card">
            <h2>Welcome, {user.username}</h2>
            <input
              placeholder="Community name"
              value={communityName}
              onChange={(event) => setCommunityName(event.target.value)}
            />
            <input
              placeholder="Community slug"
              value={communitySlug}
              onChange={(event) => setCommunitySlug(event.target.value)}
            />
            <textarea
              placeholder="Community description"
              value={communityDescription}
              onChange={(event) => setCommunityDescription(event.target.value)}
            />
            <button onClick={onCreateCommunity}>Create Community</button>
          </section>

          <section className="card">
            <h2>Communities</h2>
            <button onClick={loadCommunities}>Refresh communities</button>
            <select
              value={activeCommunityId}
              onChange={(event) => setActiveCommunityId(event.target.value)}
            >
              <option value="">Select a community</option>
              {communities.map((community) => (
                <option key={community.id} value={community.id}>
                  {community.name}
                </option>
              ))}
            </select>
            <button onClick={onJoinCommunity}>Join Community</button>
            <button onClick={() => activeCommunityId && loadPosts(activeCommunityId)}>
              Load Posts
            </button>
          </section>

          <section className="card">
            <h2>Create Post</h2>
            <textarea
              placeholder="Say something to your community..."
              value={postText}
              onChange={(event) => setPostText(event.target.value)}
            />
            <input
              placeholder="GIF URL (optional)"
              value={gifUrl}
              onChange={(event) => setGifUrl(event.target.value)}
            />
            <input
              placeholder="Video URL (optional)"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
            />
            <input
              placeholder="Video duration seconds"
              value={videoDuration}
              onChange={(event) => setVideoDuration(event.target.value)}
            />
            <button onClick={onCreatePost}>Publish in Community</button>
          </section>

          <section className="card">
            <h2>Community Feed</h2>
            {posts.map((post) => (
              <article key={post.id} className="card">
                <p>{post.content}</p>
                {post.media?.kind === "gif" && <img src={post.media.url} alt="gif" width={220} />}
                {post.media?.kind === "video" && (
                  <p>
                    Video: {post.media.url} ({post.media.durationSeconds}s)
                  </p>
                )}
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
