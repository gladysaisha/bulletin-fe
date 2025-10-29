import { Card, CardContent, Typography, Box, Avatar, Chip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Comment, AccessTime } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

// Styled components
const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: '12px',
  boxShadow: '0 4px 20px 0 rgba(0,0,0,0.1)',
  transition: 'all 0.3s ease-in-out',
  cursor: 'pointer',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 8px 30px 0 rgba(0,0,0,0.15)',
  },
}));

const PostCard = ({ post }) => {
  // Safe author name extraction with fallbacks
  const getAuthorName = () => {
    if (!post) return 'Unknown Author';
    
    // Try different possible author data structures
    if (post.author?.username) return post.author.username;
    if (post.author?.name) return post.author.name;
    if (post.authorName) return post.authorName;
    if (typeof post.author === 'string') return post.author;
    if (post.user?.username) return post.user.username;
    
    return 'Unknown Author';
  };

  // Safe author initial for avatar
  const getAuthorInitial = () => {
    const authorName = getAuthorName();
    return authorName.charAt(0).toUpperCase();
  };

  // Safe content preview
  const getContentPreview = () => {
    if (!post?.content) return 'No content available';
    
    const content = post.content;
    return content.length > 150 ? content.substring(0, 150) + '...' : content;
  };

  // Safe date formatting
  const getFormattedDate = () => {
    if (!post?.createdAt) return 'Unknown date';
    
    try {
      return new Date(post.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Check if post data is valid
  if (!post) {
    return (
      <StyledCard>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary">
            Post data is missing
          </Typography>
        </CardContent>
      </StyledCard>
    );
  }

  return (
    <StyledCard>
      <CardContent sx={{ p: 3 }}>
        {/* Header with Author Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar 
            sx={{ 
              bgcolor: 'primary.main',
              width: 40,
              height: 40,
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            {getAuthorInitial()}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
              {post.title || 'Untitled Post'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="body2" color="text.secondary">
                by {getAuthorName()}
              </Typography>
              <Typography variant="body2" color="text.secondary">•</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AccessTime sx={{ fontSize: 16 }} />
                <Typography variant="body2" color="text.secondary">
                  {getFormattedDate()}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Content Preview */}
        <Typography 
          variant="body1" 
          color="text.primary" 
          sx={{ 
            mb: 2,
            lineHeight: 1.6,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {getContentPreview()}
        </Typography>

        {/* Footer with Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* <Comment color="action" sx={{ fontSize: 18 }} />
            <Typography variant="body2" color="text.secondary">
              {post.commentCount || 0} comments
            </Typography> */}
          </Box>
          
          <Chip 
            component={RouterLink}
            to={`/posts/${post._id}`}
            label="Read More" 
            size="small" 
            color="primary" 
            variant="outlined"
            clickable
            sx={{ 
              borderRadius: '8px',
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': {
                backgroundColor: 'primary.main',
                color: 'white'
              }
            }}
          />
        </Box>
      </CardContent>
    </StyledCard>
  );
};

// Add default props for safety
PostCard.defaultProps = {
  post: {
    title: 'Untitled Post',
    content: 'No content available',
    author: 'Unknown Author',
    createdAt: new Date().toISOString(),
    commentCount: 0
  }
};

export default PostCard;