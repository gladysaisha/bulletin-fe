import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  Alert,
  Avatar,
  Chip,
} from "@mui/material";

const CommentSection = ({ postId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Effect to get user info from token for posting comments
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser({ id: payload.id, username: payload.username });
      } catch (e) {
        console.error("Failed to parse token:", e);
      }
    }
  }, []);

  // Effect to fetch comments for the post
  useEffect(() => {
    const fetchComments = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:5001/api/posts/${postId}/comments`);
        if (!response.ok) {
          throw new Error("Could not fetch comments.");
        }
        const data = await response.json();
        console.log("Fetched comments:", data); // Debug log
        setComments(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (postId) {
      fetchComments();
    }
  }, [postId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !user) {
      setError("You must be logged in and write a comment to post.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5001/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: newComment }),
        // Remove authorId from body - backend should get this from token
      });

      const data = await response.json();
      console.log("Posted comment response:", data); // Debug log

      if (!response.ok) {
        throw new Error(data.message || "Failed to post comment.");
      }
      
      // Add the new comment to the top of the list for immediate UI update
      setComments([data, ...comments]);
      setNewComment("");
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Helper function to get author name from comment
  const getAuthorName = (comment) => {
    console.log("Comment author data:", comment.author); // Debug log
    
    // Try different possible author data structures
    if (comment.author?.username) {
      return comment.author.username;
    }
    if (comment.author?.name) {
      return comment.author.name;
    }
    if (comment.authorName) {
      return comment.authorName;
    }
    if (comment.author) {
      // If author is a string directly
      return comment.author;
    }
    if (comment.user?.username) {
      return comment.user.username;
    }
    
    return "Anonymous";
  };

  // Helper function to get author initial for avatar
  const getAuthorInitial = (comment) => {
    const name = getAuthorName(comment);
    return name.charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        Comments ({comments.length})
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      {user ? (
        <Box component="form" onSubmit={handleCommentSubmit} sx={{ mb: 3 }}>
          <TextField
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            label={`Comment as ${user.username}`}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Button type="submit" variant="contained">
            Post Comment
          </Button>
        </Box>
      ) : (
        <Alert severity="info" sx={{ mb: 3 }}>
          You must be logged in to post a comment.
        </Alert>
      )}

      <List>
        {comments.length > 0 ? (
          comments.map((comment, index) => (
            <React.Fragment key={comment._id || comment.id || index}>
              <ListItem alignItems="flex-start" sx={{ py: 2 }}>
                <Avatar 
                  sx={{ 
                    bgcolor: 'primary.main', 
                    mr: 2,
                    width: 40,
                    height: 40
                  }}
                >
                  {getAuthorInitial(comment)}
                </Avatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {getAuthorName(comment)}
                      </Typography>
                      {comment.author?.username === user?.username && (
                        <Chip 
                          label="You" 
                          size="small" 
                          color="primary" 
                          variant="outlined"
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          whiteSpace: "pre-wrap",
                          mb: 1 
                        }}
                      >
                        {comment.text || comment.content}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                      >
                        {new Date(comment.createdAt || comment.date).toLocaleString()}
                      </Typography>
                    </>
                  }
                />
              </ListItem>
              {index < comments.length - 1 && (
                <Divider variant="inset" component="li" />
              )}
            </React.Fragment>
          ))
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              No comments yet. Be the first to comment!
            </Typography>
          </Box>
        )}
      </List>
    </Box>
  );
};

export default CommentSection;