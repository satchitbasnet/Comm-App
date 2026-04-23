import { useState } from "react";
import { Button, ScrollView, Text, TextInput, View } from "react-native";
import { apiCall } from "../lib/api";
import type { Community, CommunityPost, UserProfile } from "@comm-app/shared-types";

export default function Screen() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [communityId, setCommunityId] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [postText, setPostText] = useState("");
  const [gifUrl, setGifUrl] = useState("");
  const [error, setError] = useState("");

  const signup = async () => {
    try {
      setError("");
      const created = await apiCall<UserProfile>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, username })
      });
      setUser(created);
      const all = await apiCall<Community[]>("/communities");
      setCommunities(all);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const joinAndLoad = async () => {
    if (!user || !communityId) return;
    try {
      await apiCall(`/communities/${communityId}/join`, {
        method: "POST",
        body: JSON.stringify({ userId: user.id })
      });
      const feed = await apiCall<CommunityPost[]>(`/posts/community/${communityId}`);
      setPosts(feed);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const createPost = async () => {
    if (!user || !communityId) return;
    try {
      await apiCall("/posts", {
        method: "POST",
        body: JSON.stringify({
          authorId: user.id,
          communityId,
          content: postText,
          media: gifUrl ? { id: "gif-mobile", kind: "gif", url: gifUrl } : undefined
        })
      });
      const feed = await apiCall<CommunityPost[]>(`/posts/community/${communityId}`);
      setPosts(feed);
      setPostText("");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#090d16" }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: "white", fontSize: 24, marginBottom: 12 }}>Comm Mobile</Text>
      {error.length > 0 && <Text style={{ color: "#ff8f8f" }}>{error}</Text>}

      {!user ? (
        <View style={{ gap: 8 }}>
          <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={inputStyle} />
          <TextInput
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            style={inputStyle}
          />
          <Button title="Create Profile" onPress={signup} />
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <Text style={{ color: "white" }}>Logged in as {user.username}</Text>
          <TextInput
            placeholder="Community ID"
            value={communityId}
            onChangeText={setCommunityId}
            style={inputStyle}
          />
          <Button title="Join Community + Load Feed" onPress={joinAndLoad} />
          <TextInput
            placeholder="Post text"
            value={postText}
            onChangeText={setPostText}
            style={inputStyle}
          />
          <TextInput placeholder="GIF URL (optional)" value={gifUrl} onChangeText={setGifUrl} style={inputStyle} />
          <Button title="Publish in Community" onPress={createPost} />
          {communities.map((community) => (
            <Text key={community.id} style={{ color: "#91b7ff" }}>
              {community.name}: {community.id}
            </Text>
          ))}
          {posts.map((post) => (
            <View key={post.id} style={{ padding: 10, backgroundColor: "#111a2d", borderRadius: 8 }}>
              <Text style={{ color: "white" }}>{post.content}</Text>
              {!!post.media?.url && <Text style={{ color: "#90a8d6" }}>{post.media.url}</Text>}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const inputStyle = {
  color: "white",
  borderWidth: 1,
  borderColor: "#2d3d5e",
  borderRadius: 8,
  padding: 10
} as const;
