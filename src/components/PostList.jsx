import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  Box,
  TextField,
  Fade,
  Zoom,
  Slide,
  Grow,
  Card,
  alpha,
  Button,
  Menu,
  MenuItem,
  Chip,
  Stack,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import {
  FilterList,
  Sort,
  AccessTime,
  Comment as CommentIcon,
  Whatshot,
  TrendingUp,
} from '@mui/icons-material';
import PostCard from './PostCard';

// Animation keyframes
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
`;

const shimmer = keyframes`
  0% {
    background-position: -468px 0;
  }
  100% {
    background-position: 468px 0;
  }
`;

// Styled components
const AnimatedContainer = styled(Container)(({ theme }) => ({
  '&.MuiContainer-root': {
    animation: `${fadeInUp} 0.6s ease-out`,
  }
}));

const SearchField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    transition: 'all 0.3s ease-in-out',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: theme.shadows[4],
    },
    '&.Mui-focused': {
      transform: 'translateY(-2px)',
      boxShadow: `0 4px 20px 0 ${alpha(theme.palette.primary.main, 0.3)}`,
    },
  },
}));

const LoadingCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(3),
  marginBottom: theme.spacing(2),
  background: `linear-gradient(90deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.light, 0.1)} 50%, ${theme.palette.background.paper} 100%)`,
  backgroundSize: '800px 100%',
  animation: `${shimmer} 2s infinite linear`,
}));

const StyledGrid = styled(Grid)(({ theme }) => ({
  '& .post-item': {
    transition: 'all 0.3s ease-in-out',
    '&:hover': {
      transform: 'translateY(-8px)',
    },
  },
}));

const FilterButton = styled(Button)(({ theme }) => ({
  borderRadius: '12px',
  padding: '8px 16px',
  fontWeight: 600,
  textTransform: 'none',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  '&:hover': {
    border: `1px solid ${theme.palette.primary.main}`,
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
  },
}));

const PostList = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchFocus, setSearchFocus] = useState(false);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [sortBy, setSortBy] = useState("latest"); // "latest", "most-comments", "trending"

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        // Simulate loading for better animation visibility
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const response = await fetch('http://localhost:5001/api/posts');
        if (!response.ok) throw new Error('Failed to fetch posts');
        const data = await response.json();
        setPosts(data);
        setFilteredPosts(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Filter and sort posts based on search term and sort selection
  useEffect(() => {
    let result = posts.filter((post) =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Apply sorting
    switch (sortBy) {
      case "latest":
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "most-comments":
        result.sort((a, b) => (b.commentCount || 0) - (a.commentCount || 0));
        break;
      case "trending":
        // You can implement more complex trending algorithm here
        result.sort((a, b) => {
          const aScore = (a.commentCount || 0) + (a.likeCount || 0);
          const bScore = (b.commentCount || 0) + (b.likeCount || 0);
          return bScore - aScore;
        });
        break;
      default:
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    setFilteredPosts(result);
  }, [posts, searchTerm, sortBy]);

  // Sort menu handlers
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

  // Get sort display text
  const getSortDisplayText = () => {
    switch (sortBy) {
      case "latest":
        return "Latest";
      case "oldest":
        return "Oldest";
      case "most-comments":
        return "Most Comments";
      case "trending":
        return "Trending";
      default:
        return "Latest";
    }
  };

  // Get sort icon
  const getSortIcon = () => {
    switch (sortBy) {
      case "latest":
        return <AccessTime />;
      case "oldest":
        return <Sort />;
      case "most-comments":
        return <CommentIcon />;
      case "trending":
        return <Whatshot />;
      default:
        return <FilterList />;
    }
  };

  // Loading skeleton with animation
  if (loading) {
    return (
      <Fade in={loading} timeout={500}>
        <Box sx={{ p: 3 }}>
          <Typography 
            variant="h4" 
            component="h1" 
            gutterBottom 
            sx={{ 
              animation: `${pulse} 2s infinite`,
              textAlign: 'center'
            }}
          >
            Loading Posts...
          </Typography>
          
          {/* Animated search skeleton */}
          <LoadingCard sx={{ mb: 3 }} />
          
          {/* Post skeletons */}
          {[1, 2, 3].map((item) => (
            <Grow in={loading} timeout={800} key={item}>
              <LoadingCard>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box 
                    sx={{ 
                      width: 40, 
                      height: 40, 
                      borderRadius: '50%', 
                      bgcolor: 'grey.300',
                      mr: 2 
                    }} 
                  />
                  <Box sx={{ flex: 1 }}>
                    <Box 
                      sx={{ 
                        height: 20, 
                        bgcolor: 'grey.300', 
                        borderRadius: 1,
                        mb: 1 
                      }} 
                    />
                    <Box 
                      sx={{ 
                        height: 16, 
                        bgcolor: 'grey.200', 
                        borderRadius: 1,
                        width: '60%' 
                      }} 
                    />
                  </Box>
                </Box>
                <Box 
                  sx={{ 
                    height: 16, 
                    bgcolor: 'grey.300', 
                    borderRadius: 1,
                    mb: 1 
                  }} 
                />
                <Box 
                  sx={{ 
                    height: 16, 
                    bgcolor: 'grey.200', 
                    borderRadius: 1,
                    width: '80%' 
                  }} 
                />
              </LoadingCard>
            </Grow>
          ))}
        </Box>
      </Fade>
    );
  }

  if (error) {
    return (
      <Zoom in={true} timeout={500}>
        <Box sx={{ p: 3 }}>
          <Alert 
            severity="error" 
            sx={{ 
              transform: 'scale(0.9)',
              animation: `${pulse} 1.5s ease-in-out`,
              '&:hover': {
                transform: 'scale(1)',
                transition: 'transform 0.3s ease-in-out'
              }
            }}
          >
            {error}
          </Alert>
        </Box>
      </Zoom>
    );
  }

  return (
    <AnimatedContainer>
      <Slide direction="down" in={true} timeout={600}>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          sx={{ 
            textAlign: 'center',
            background: 'linear-gradient(45deg, #114774ff 30%, #01181dff 90%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            fontWeight: 'bold',
            mb: 4
          }}
        >
          Bulletin Board
        </Typography>
      </Slide>

      {/* Search and Filter Section */}
      <Box sx={{ mb: 4 }}>
        <Grow in={true} timeout={800}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search Bar */}
            <SearchField
              label="Search posts..."
              variant="outlined"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setSearchFocus(true)}
              onBlur={() => setSearchFocus(false)}
              sx={{ flex: 1, minWidth: 300 }}
              InputProps={{
                sx: {
                  fontSize: '1.1rem',
                  py: 1,
                }
              }}
            />

            {/* Filter Section */}
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip 
                label={`${filteredPosts.length} posts`} 
                color="primary" 
                variant="outlined"
              />
              
              <FilterButton
                variant="outlined"
                startIcon={getSortIcon()}
                endIcon={<FilterList />}
                onClick={handleSortClick}
                sx={{ minWidth: '160px' }}
              >
                {getSortDisplayText()}
              </FilterButton>

              <Menu
                anchorEl={sortAnchorEl}
                open={Boolean(sortAnchorEl)}
                onClose={handleSortClose}
                PaperProps={{
                  sx: {
                    borderRadius: '12px',
                    mt: 1,
                  }
                }}
              >
                <MenuItem 
                  onClick={() => handleSortSelect("latest")}
                  selected={sortBy === "latest"}
                  sx={{ borderRadius: '8px', mx: 1, my: 0.5 }}
                >
                  <AccessTime sx={{ mr: 2, color: 'primary.main' }} />
                  Latest First
                </MenuItem>
                <MenuItem 
                  onClick={() => handleSortSelect("oldest")}
                  selected={sortBy === "oldest"}
                  sx={{ borderRadius: '8px', mx: 1, my: 0.5 }}
                >
                  <Sort sx={{ mr: 2, color: 'primary.main' }} />
                  Oldest First
                </MenuItem>
                <MenuItem 
                  onClick={() => handleSortSelect("most-comments")}
                  selected={sortBy === "most-comments"}
                  sx={{ borderRadius: '8px', mx: 1, my: 0.5 }}
                >
                  <CommentIcon sx={{ mr: 2, color: 'primary.main' }} />
                  Most Comments
                </MenuItem>
                <MenuItem 
                  onClick={() => handleSortSelect("trending")}
                  selected={sortBy === "trending"}
                  sx={{ borderRadius: '8px', mx: 1, my: 0.5 }}
                >
                  <Whatshot sx={{ mr: 2, color: 'primary.main' }} />
                  Trending
                </MenuItem>
              </Menu>
            </Stack>
          </Box>
        </Grow>

        {/* Active Filters Info */}
        {searchTerm && (
          <Fade in={true} timeout={300}>
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Showing results for: 
              </Typography>
              <Chip 
                label={`"${searchTerm}"`} 
                size="small" 
                onDelete={() => setSearchTerm("")}
              />
              <Typography variant="body2" color="text.secondary">
                sorted by {getSortDisplayText().toLowerCase()}
              </Typography>
            </Box>
          </Fade>
        )}
      </Box>

      {/* Posts Grid */}
      <StyledGrid container spacing={3}>
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post, index) => (
            <Grid 
              item 
              xs={12} 
              key={post._id}
              className="post-item"
            >
              <Grow in={true} timeout={800 + (index * 100)}>
                <Box>
                  <PostCard post={post} />
                </Box>
              </Grow>
            </Grid>
          ))
        ) : (
          <Fade in={true} timeout={500}>
            <Box sx={{ textAlign: 'center', width: '100%', mt: 4 }}>
              <Typography 
                variant="h6" 
                color="text.secondary"
                sx={{
                  animation: `${pulse} 2s infinite`,
                  opacity: 0.7
                }}
              >
                {searchTerm ? 'No posts match your search.' : 'No posts available.'}
              </Typography>
              {searchTerm && (
                <Button 
                  variant="outlined" 
                  onClick={() => setSearchTerm("")}
                  sx={{ mt: 2 }}
                >
                  Clear Search
                </Button>
              )}
            </Box>
          </Fade>
        )}
      </StyledGrid>

      {/* Floating action button for quick actions */}
      <Fade in={filteredPosts.length > 0} timeout={1000}>
        <Box
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            animation: `${pulse} 3s infinite ease-in-out`,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: 3,
              transition: 'all 0.3s ease-in-out',
              '&:hover': {
                transform: 'scale(1.1) rotate(180deg)',
                boxShadow: 6,
              }
            }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            ↑
          </Box>
        </Box>
      </Fade>
    </AnimatedContainer>
  );
};

export default PostList;