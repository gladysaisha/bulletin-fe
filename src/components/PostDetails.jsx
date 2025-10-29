import { useState, useEffect } from "react";
import { useParams, Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Box,
  Divider,
  TextField,
  List,
  ListItem,
  ListItemText,
  Paper,
  Menu,
  MenuItem,
  Chip,
  IconButton,
  Avatar,
} from "@mui/material";
import {
  FilterList,
  Sort,
  Comment as CommentIcon,
  AccessTime,
  Whatshot,
  Edit,
  Delete,
  ArrowBack,
  Person,
} from "@mui/icons-material";

const PostDetails = () => {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [filteredComments, setFilteredComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [error, setError] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [user, setUser] = useState(null);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [sortBy, setSortBy] = useState("latest");
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ Decode token to identify logged-in user
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser({ id: payload.id, username: payload.username });
      } catch {
        console.warn("Invalid token");
      }
    }
  }, []);

  // ✅ Fetch post + comments
  useEffect(() => {
    const fetchPostAndComments = async () => {
      try {
        // Fetch post
        const postRes = await fetch(`http://localhost:5001/api/posts/${id}`);
        if (!postRes.ok) throw new Error("Failed to fetch post");
        const postData = await postRes.json();
        setPost(postData);

        // Fetch comments
        const commentRes = await fetch(`http://localhost:5001/api/posts/${id}/comments`);
        if (!commentRes.ok) throw new Error("Failed to fetch comments");
        const commentData = await commentRes.json();
        console.log("Fetched comments:", commentData); // Debug log
        setComments(commentData);
        setFilteredComments(commentData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPostAndComments();
  }, [id]);

  // ✅ Sort comments
  useEffect(() => {
    if (comments.length > 0) {
      let sortedComments = [...comments];
      
      switch (sortBy) {
        case "latest":
          sortedComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          break;
        case "oldest":
          sortedComments.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
          break;
        case "most-liked":
          // If you have like functionality, you can implement it here
          // sortedComments.sort((a, b) => (b.likes || 0) - (a.likes || 0));
          break;
        default:
          sortedComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
      
      setFilteredComments(sortedComments);
    }
  }, [comments, sortBy]);

  // ✅ Add comment
  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    const token = localStorage.getItem("token");

    if (!token) {
      setError("You must be logged in to comment.");
      return;
    }

    setCommentLoading(true);
    try {
      const response = await fetch(`http://localhost:5001/api/posts/${id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: commentText }),
      });

      const data = await response.json();
      console.log("Posted comment response:", data); // Debug log
      if (!response.ok) throw new Error(data.message || "Failed to add comment");

      setComments((prev) => [data, ...prev]);
      setCommentText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCommentLoading(false);
    }
  };

  // ✅ Delete post
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("You must be logged in to delete a post.");
        return;
      }

      const res = await fetch(`http://localhost:5001/api/posts/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete post");

      alert("Post deleted successfully!");
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  // ✅ Sort menu handlers
  const handleSortClick = (event) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchorEl(null);
  };

  const handleSortSelect = (sortType) => {
    setSortBy(sortType);
    handleSortClose();
  };

  // ✅ Get sort display text
  const getSortDisplayText = () => {
    switch (sortBy) {
      case "latest":
        return "Latest";
      case "oldest":
        return "Oldest";
      case "most-liked":
        return "Most Liked";
      default:
        return "Latest";
    }
  };

  // ✅ Get sort icon
  const getSortIcon = () => {
    switch (sortBy) {
      case "latest":
        return <AccessTime />;
      case "oldest":
        return <Sort />;
      case "most-liked":
        return <Whatshot />;
      default:
        return <FilterList />;
    }
  };

  // ✅ Helper function to get author name from comment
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

  // ✅ Helper function to get author initial for avatar
  const getAuthorInitial = (comment) => {
    const name = getAuthorName(comment);
    return name.charAt(0).toUpperCase();
  };

  // ✅ Check if comment belongs to current user
  const isCurrentUserComment = (comment) => {
    const authorName = getAuthorName(comment);
    return user && authorName === user.username;
  };

  if (loading)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Box>
    );

  if (error) return (
    <Alert severity="error" sx={{ m: 2 }}>
      {error}
    </Alert>
  );
  
  if (!post) return (
    <Alert severity="warning" sx={{ m: 2 }}>
      Post not found
    </Alert>
  );

  const isAuthor =
    user &&
    ((typeof post.authorId === "string" && post.authorId === user.id) ||
      (typeof post.authorId === "object" && post.authorId._id === user.id));

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Back Button */}
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate("/")}
        sx={{ mb: 3, borderRadius: '8px' }}
      >
        Back to Posts
      </Button>

      {/* ✅ Post Content */}
      <Card sx={{ mb: 4, borderRadius: 2, boxShadow: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
            {post.title}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <Person />
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                {post.author}
                {isAuthor && (
                  <Chip 
                    label="Author" 
                    size="small" 
                    color="primary" 
                    variant="outlined"
                    sx={{ ml: 1 }}
                  />
                )}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(post.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />
          
          <Typography variant="body1" sx={{ 
            whiteSpace: "pre-wrap", 
            lineHeight: 1.7,
            fontSize: '1.1rem',
            p: 2,
            borderRadius: 1,
            backgroundColor: 'grey.50'
          }}>
            {post.content}
          </Typography>
        </CardContent>

        {/* Action Buttons */}
        <Box sx={{ p: 3, display: "flex", justifyContent: "flex-end", gap: 2, borderTop: 1, borderColor: 'divider' }}>
          {isAuthor && (
            <>
              <Button
                component={RouterLink}
                to={`/edit/${post._id}`}
                variant="contained"
                startIcon={<Edit />}
                sx={{ borderRadius: 2 }}
              >
                Edit Post
              </Button>
              <Button 
                onClick={handleDelete} 
                variant="contained" 
                color="error"
                startIcon={<Delete />}
                sx={{ borderRadius: 2 }}
              >
                Delete
              </Button>
            </>
          )}
        </Box>
      </Card>

      {/* ✅ Comments Section */}
      <Paper sx={{ p: 4, borderRadius: 2, boxShadow: 2 }}>
        {/* Comments Header with Filter */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <CommentIcon color="primary" sx={{ fontSize: 32 }} />
            <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold' }}>
              Comments ({comments.length})
            </Typography>
            <Chip 
              label={`${comments.length} total`} 
              color="primary" 
              variant="outlined"
            />
          </Box>
          
          {/* Sort Filter Menu */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Sort by:
            </Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={getSortIcon()}
              endIcon={<FilterList />}
              onClick={handleSortClick}
              sx={{ minWidth: '140px', borderRadius: 2 }}
            >
              {getSortDisplayText()}
            </Button>
            <Menu
              anchorEl={sortAnchorEl}
              open={Boolean(sortAnchorEl)}
              onClose={handleSortClose}
              PaperProps={{ sx: { borderRadius: 2, mt: 1 } }}
            >
              <MenuItem 
                onClick={() => handleSortSelect("latest")}
                selected={sortBy === "latest"}
                sx={{ borderRadius: 1, mx: 1, my: 0.5 }}
              >
                <AccessTime sx={{ mr: 2, color: 'primary.main' }} />
                Latest First
              </MenuItem>
              <MenuItem 
                onClick={() => handleSortSelect("oldest")}
                selected={sortBy === "oldest"}
                sx={{ borderRadius: 1, mx: 1, my: 0.5 }}
              >
                <Sort sx={{ mr: 2, color: 'primary.main' }} />
                Oldest First
              </MenuItem>
              <MenuItem 
                onClick={() => handleSortSelect("most-liked")}
                selected={sortBy === "most-liked"}
                disabled
                sx={{ borderRadius: 1, mx: 1, my: 0.5 }}
              >
                <Whatshot sx={{ mr: 2, color: 'primary.main' }} />
                Most Liked
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Comments List */}
        {filteredComments.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <CommentIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2, opacity: 0.5 }} />
            <Typography variant="h5" color="text.secondary" gutterBottom>
              No comments yet
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Be the first to share your thoughts!
            </Typography>
          </Box>
        ) : (
          <List sx={{ mb: 3 }}>
            {filteredComments.map((comment, index) => (
              <ListItem 
                key={comment._id} 
                alignItems="flex-start" 
                sx={{ 
                  py: 3,
                  borderRadius: 2,
                  backgroundColor: 'background.default',
                  mb: 2,
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  }
                }}
              >
                <Avatar 
                  sx={{ 
                    bgcolor: isCurrentUserComment(comment) ? 'primary.main' : 'secondary.main',
                    mr: 3,
                    width: 48,
                    height: 48
                  }}
                >
                  {getAuthorInitial(comment)}
                </Avatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                          {getAuthorName(comment)}
                        </Typography>
                        {isCurrentUserComment(comment) && (
                          <Chip 
                            label="You" 
                            size="small" 
                            color="primary" 
                            variant="outlined"
                          />
                        )}
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(comment.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Typography variant="body1" sx={{ whiteSpace: "pre-wrap", mt: 1, lineHeight: 1.6 }}>
                      {comment.text || comment.content}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}

        {/* Add Comment */}
        <Box sx={{ mt: 4, p: 3, backgroundColor: 'grey.50', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
            Add a Comment
          </Typography>
          <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
            <Avatar 
              sx={{ 
                bgcolor: user ? 'primary.main' : 'grey.400',
                width: 48,
                height: 48,
                mt: 1
              }}
            >
              {user ? user.username.charAt(0).toUpperCase() : '?'}
            </Avatar>
            <TextField
              fullWidth
              size="medium"
              label={user ? `Comment as ${user.username}...` : "Please login to comment"}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={!user}
              multiline
              rows={4}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
            <Button
              variant="contained"
              color="primary"
              disabled={commentLoading || !user || !commentText.trim()}
              onClick={handleAddComment}
              sx={{ 
                minWidth: '120px', 
                height: 'fit-content',
                borderRadius: 2,
                py: 1.5
              }}
            >
              {commentLoading ? "Posting..." : "Post Comment"}
            </Button>
          </Box>
          {!user && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
              You need to be logged in to comment
            </Typography>
          )}
        </Box>

        {/* Sort Info */}
        {filteredComments.length > 0 && (
          <Box sx={{ mt: 3, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              Showing {filteredComments.length} comments sorted by {getSortDisplayText().toLowerCase()}
            </Typography>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default PostDetails;