import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Typography,
    TextField,
    Button,
    Box,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    Fade,
    Slide,
    Chip,
    Avatar,
    Divider,
    Paper,
    alpha,
    IconButton,
    Tooltip,
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import {
    PostAdd,
    ArrowBack,
    FormatBold,
    FormatItalic,
    FormatListBulleted,
    FormatListNumbered,
    Link,
    Image,
    Send,
    Person,
} from '@mui/icons-material';

// Animations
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
    transform: scale(1.02);
  }
  100% {
    transform: scale(1);
  }
`;

// Styled components
const GradientCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.light, 0.05)} 100%)`,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
  borderRadius: '16px',
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.1)',
  animation: `${fadeInUp} 0.6s ease-out`,
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    transition: 'all 0.3s ease-in-out',
    '&:hover': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused': {
      boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
    },
  },
}));

const ContentTextField = styled(StyledTextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    fontSize: '1.1rem',
    lineHeight: '1.6',
  },
}));

const SubmitButton = styled(Button)(({ theme }) => ({
  borderRadius: '12px',
  padding: '12px 24px',
  fontWeight: 'bold',
  fontSize: '1.1rem',
  textTransform: 'none',
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  boxShadow: '0 4px 15px 0 rgba(46, 8, 185, 0.3)',
  transition: 'all 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 20px 0 rgba(46, 8, 185, 0.4)',
    background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
  },
  '&:disabled': {
    background: theme.palette.grey[300],
    boxShadow: 'none',
  },
}));

const CreatePost = () => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [user, setUser] = useState(null);
    const [charCount, setCharCount] = useState(0);
    const navigate = useNavigate();

    // Get user info from token
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUser({ username: payload.username, email: payload.email });
            } catch (error) {
                console.error('Failed to parse token:', error);
            }
        }
    }, []);

    // Update character count
    useEffect(() => {
        setCharCount(content.length);
    }, [content]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        if (!title.trim() || !content.trim()) {
            setError('Title and content are required.');
            setLoading(false);
            return;
        }

        if (title.length < 5) {
            setError('Title should be at least 5 characters long.');
            setLoading(false);
            return;
        }

        if (content.length < 10) {
            setError('Content should be at least 10 characters long.');
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');

            if (!token) {
                setError('You must be logged in to create a post.');
                setLoading(false);
                return;
            }

            const response = await fetch('http://localhost:5001/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ title: title.trim(), content: content.trim() }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to create post');
            }

            setSuccess(true);
            setTimeout(() => {
                navigate('/');
            }, 1500);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate('/');
    };

    const insertFormatting = (format) => {
        const textarea = document.querySelector('textarea[name="content"]');
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = content.substring(start, end);
        
        let newText = content;
        let newCursorPos = start;
        
        switch (format) {
            case 'bold':
                newText = content.substring(0, start) + `**${selectedText}**` + content.substring(end);
                newCursorPos = start + 2 + selectedText.length + 2;
                break;
            case 'italic':
                newText = content.substring(0, start) + `*${selectedText}*` + content.substring(end);
                newCursorPos = start + 1 + selectedText.length + 1;
                break;
            case 'bullet':
                newText = content.substring(0, start) + `\n• ${selectedText}` + content.substring(end);
                newCursorPos = start + 3 + selectedText.length;
                break;
            case 'number':
                newText = content.substring(0, start) + `\n1. ${selectedText}` + content.substring(end);
                newCursorPos = start + 4 + selectedText.length;
                break;
            default:
                break;
        }
        
        setContent(newText);
        // Focus back on textarea and set cursor position
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    };

    const getContentHeight = () => {
        const lineCount = (content.match(/\n/g) || []).length + 1;
        return Math.max(6, Math.min(12, lineCount + 2));
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            {/* Back Button */}
            <Slide direction="right" in={true} timeout={500}>
                <Button
                    startIcon={<ArrowBack />}
                    onClick={handleBack}
                    sx={{ mb: 3, borderRadius: '8px' }}
                >
                    Back to Posts
                </Button>
            </Slide>

            <GradientCard>
                <CardContent sx={{ p: 4 }}>
                    {/* Header */}
                    <Box sx={{ textAlign: 'center', mb: 4 }}>
                        <PostAdd sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                        <Typography 
                            variant="h3" 
                            component="h1" 
                            gutterBottom
                            sx={{
                                fontWeight: 'bold',
                                background: 'linear-gradient(135deg, #2e08b9 0%, #667eea 100%)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                color: 'transparent',
                            }}
                        >
                            Create New Post
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Share your thoughts with the community
                        </Typography>
                    </Box>

                    {/* User Info */}
                    {user && (
                        <Fade in={true} timeout={800}>
                            <Paper 
                                sx={{ 
                                    p: 2, 
                                    mb: 3, 
                                    background: `linear-gradient(135deg, ${alpha('#f8f9ff', 0.8)} 0%, ${alpha('#e3f2fd', 0.8)} 100%)`,
                                    borderRadius: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2
                                }}
                            >
                                <Avatar sx={{ bgcolor: 'primary.main' }}>
                                    <Person />
                                </Avatar>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight="bold">
                                        {user.username}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {user.email}
                                    </Typography>
                                </Box>
                                <Chip 
                                    label="Author" 
                                    color="primary" 
                                    variant="outlined"
                                    sx={{ ml: 'auto' }}
                                />
                            </Paper>
                        </Fade>
                    )}

                    {/* Success Message */}
                    {success && (
                        <Fade in={success}>
                            <Alert 
                                severity="success" 
                                sx={{ 
                                    mb: 3,
                                    borderRadius: '12px',
                                    animation: `${pulse} 2s infinite`,
                                }}
                            >
                                Post created successfully! Redirecting...
                            </Alert>
                        </Fade>
                    )}

                    {/* Error Message */}
                    {error && (
                        <Fade in={!!error}>
                            <Alert 
                                severity="error" 
                                sx={{ 
                                    mb: 3,
                                    borderRadius: '12px',
                                }}
                            >
                                {error}
                            </Alert>
                        </Fade>
                    )}

                    <form onSubmit={handleSubmit}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {/* Title Field */}
                            <Box>
                                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                                    Title *
                                </Typography>
                                <StyledTextField
                                    name="title"
                                    placeholder="Enter a compelling title for your post..."
                                    variant="outlined"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    fullWidth
                                    inputProps={{ maxLength: 100 }}
                                    disabled={loading}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Be specific and descriptive
                                    </Typography>
                                    <Typography 
                                        variant="caption" 
                                        color={title.length > 80 ? 'error' : 'text.secondary'}
                                    >
                                        {title.length}/100
                                    </Typography>
                                </Box>
                            </Box>

                            <Divider />

                            {/* Content Field */}
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                        Content *
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                                        <Tooltip title="Bold">
                                            <IconButton size="small" onClick={() => insertFormatting('bold')}>
                                                <FormatBold />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Italic">
                                            <IconButton size="small" onClick={() => insertFormatting('italic')}>
                                                <FormatItalic />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Bullet List">
                                            <IconButton size="small" onClick={() => insertFormatting('bullet')}>
                                                <FormatListBulleted />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Numbered List">
                                            <IconButton size="small" onClick={() => insertFormatting('number')}>
                                                <FormatListNumbered />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </Box>
                                <ContentTextField
                                    name="content"
                                    placeholder="Write your post content here... You can use markdown formatting like **bold**, *italic*, etc."
                                    variant="outlined"
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    required
                                    fullWidth
                                    multiline
                                    rows={getContentHeight()}
                                    disabled={loading}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Supports markdown formatting
                                    </Typography>
                                    <Typography 
                                        variant="caption" 
                                        color={
                                            charCount < 10 ? 'error' : 
                                            charCount > 1000 ? 'warning' : 'text.secondary'
                                        }
                                    >
                                        {charCount} characters
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Submit Button */}
                            <Fade in={title.length > 0 || content.length > 0}>
                                <Box sx={{ textAlign: 'center', mt: 2 }}>
                                    <SubmitButton
                                        type="submit"
                                        variant="contained"
                                        disabled={loading || !title.trim() || !content.trim()}
                                        startIcon={loading ? <CircularProgress size={20} /> : <Send />}
                                        size="large"
                                    >
                                        {loading ? 'Creating Post...' : 'Publish Post'}
                                    </SubmitButton>
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                        Your post will be visible to all community members
                                    </Typography>
                                </Box>
                            </Fade>
                        </Box>
                    </form>
                </CardContent>
            </GradientCard>
        </Container>
    );
};

export default CreatePost;