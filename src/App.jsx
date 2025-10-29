import { BrowserRouter as Router, Route, Routes, Link as RouterLink } from "react-router-dom";
import {
  CssBaseline,
  Container,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Alert,
  IconButton,
  TextField,
  InputAdornment,
  styled,
  alpha,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useState, useEffect } from "react";
import { Visibility, VisibilityOff, Close } from "@mui/icons-material";

import PostList from "./components/PostList";
import PostDetails from "./components/PostDetails";
import CreatePost from "./components/CreatePost";
import EditPost from "./components/EditPost";
import AuthSuccess from "./auth/success";
import "./components/styles.css";

// Styled components for gradient AppBar
const GradientAppBar = styled(AppBar)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, #667eea 100%)`,
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
  backdropFilter: 'blur(4px)',
  border: '1px solid rgba(255, 255, 255, 0.18)',
  
  '& .MuiToolbar-root': {
    minHeight: '70px',
  },
  
  '& .MuiTypography-h6': {
    fontWeight: 'bold',
    fontSize: '1.5rem',
    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  
  '& .MuiButton-root': {
    fontWeight: 600,
    borderRadius: '25px',
    padding: '8px 20px',
    margin: '0 4px',
    transition: 'all 0.3s ease',
    textTransform: 'none',
    fontSize: '0.9rem',
    
    '&:hover': {
      backgroundColor: 'rgba(255,255,255,0.15)',
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    },
  },
}));

const theme = createTheme({
  palette: {
    primary: {
      main: "#2e08b9",
    },
    secondary: {
      main: "#f50057",
    }
  },
  background: {
    default: "#f4f6f8",
    paper: "#ffffff",
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  // ✅ Check token on load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser({ id: payload.id, email: payload.email, username: payload.username });
        setIsLoggedIn(true);
      } catch {
        console.warn("Invalid token");
        localStorage.removeItem("token");
      }
    }
  }, []);

  const openAuthModal = () => {
    setAuthModalOpen(true);
    setErrors({});
    setFormData({ email: "", username: "", password: "", confirmPassword: "" });
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setErrors({});
    setFormData({ email: "", username: "", password: "", confirmPassword: "" });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setErrors({});
    setFormData({ email: "", username: "", password: "", confirmPassword: "" });
  };

  // Validation
  const validateRegister = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email";
    if (!formData.username) newErrors.username = "Username is required";
    else if (formData.username.length < 3) newErrors.username = "Minimum 3 characters";
    if (!formData.password) newErrors.password = "Password required";
    else if (formData.password.length < 6) newErrors.password = "Minimum 6 characters";
    if (!formData.confirmPassword) newErrors.confirmPassword = "Confirm password required";
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    return newErrors;
  };

  const validateLogin = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email required";
    if (!formData.password) newErrors.password = "Password required";
    return newErrors;
  };

  // Register
  const handleRegister = async (e) => {
    e.preventDefault();
    const newErrors = validateRegister();
    if (Object.keys(newErrors).length) return setErrors(newErrors);

    try {
      const res = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      localStorage.setItem("token", data.token);
      setUser(data.user);
      setIsLoggedIn(true);
      closeAuthModal();
      
      // Show success message
      setErrors({ success: "Registration successful! Welcome!" });
      setTimeout(() => setErrors({}), 3000);
    } catch (err) {
      setErrors({ submit: err.message });
    }
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    const newErrors = validateLogin();
    if (Object.keys(newErrors).length) return setErrors(newErrors);

    try {
      const res = await fetch("http://localhost:5001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");

      localStorage.setItem("token", data.token);
      setUser(data.user);
      setIsLoggedIn(true);
      closeAuthModal();
      
      // Show success message
      setErrors({ success: `Welcome back, ${data.user.username}!` });
      setTimeout(() => setErrors({}), 3000);
    } catch (err) {
      setErrors({ submit: err.message });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUser(null);
    
    // Show logout message
    setErrors({ success: "You have been logged out successfully." });
    setTimeout(() => setErrors({}), 3000);
  };

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:5001/api/auth/google";
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {/* Navbar with Gradient */}
        <GradientAppBar position="static">
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              <Button 
                color="inherit" 
                component={RouterLink} 
                to="/"
                sx={{ 
                  fontSize: '1.3rem',
                  fontWeight: 'bold',
                }}
              >
                📋 Bulletin Board
              </Button>
            </Typography>

            {isLoggedIn ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontWeight: 500,
                    textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                  }}
                >
                  👋 Welcome, {user?.username}
                </Typography>
                <Button 
                  color="inherit" 
                  component={RouterLink} 
                  to="/create"
                  startIcon={<span>✏️</span>}
                >
                  Create Post
                </Button>
                <Button 
                  color="inherit" 
                  onClick={handleLogout}
                  startIcon={<span>🚪</span>}
                >
                  Logout
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button 
                  color="inherit" 
                  component={RouterLink} 
                  to="/create"
                  startIcon={<span>✏️</span>}
                >
                  Create Post
                </Button>
                <Button 
                  color="inherit" 
                  onClick={openAuthModal}
                  startIcon={<span>🔐</span>}
                  sx={{
                    backgroundColor: 'white',
                    color: 'primary.main',
                    '&:hover': {
                    backgroundColor: 'grey.100',
                      
                    }
                  }}
                >
                  Login / Register
                </Button>
              </Box>
            )}
          </Toolbar>
        </GradientAppBar>

        {/* Main Content */}
        <Container>
          <Box sx={{ my: 4 }}>
            {/* Success Messages */}
            {errors.success && (
              <Alert 
                severity="success" 
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  animation: 'fadeIn 0.5s ease-in'
                }}
              >
                {errors.success}
              </Alert>
            )}
            
            <Routes>
              <Route path="/" element={<PostList />} />
              <Route path="/posts/:id" element={<PostDetails />} />
              <Route path="/create" element={<CreatePost />} />
              <Route path="/edit/:id" element={<EditPost />} />
              <Route path="/auth/success" element={<AuthSuccess />} /> 
            </Routes>
          </Box>
        </Container>

        {/* Auth Modal */}
        <Dialog 
          open={authModalOpen} 
          onClose={closeAuthModal} 
          maxWidth="sm" 
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: '16px',
              background: `white`,
              boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
            }
          }}
        >
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold' }}>
                {activeTab === 0 ? "Welcome Back" : "Join Us"}
              </Typography>
              <IconButton onClick={closeAuthModal} size="small">
                <Close />
              </IconButton>
            </Box>
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange} 
              centered
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '1rem',
                }
              }}
            >
              <Tab label="Login" />
              <Tab label="Register" />
            </Tabs>
          </DialogTitle>

          <DialogContent>
            {errors.submit && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 2,
                  borderRadius: 2
                }}
              >
                {errors.submit}
              </Alert>
            )}

            {activeTab === 0 ? (
              // Login Form
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  variant="outlined"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                    }
                  }}
                />
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                  error={!!errors.password}
                  helperText={errors.password}
                  variant="outlined"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                    }
                  }}
                />
                <Button 
                
                  fullWidth 
                  variant="outlined" 
                  sx={{ 
                    mt: 2,
                    borderRadius: '12px',
                    py: 1.5,
                    fontWeight: 600
                  }} 
                  onClick={handleGoogleLogin}
                >
                  
                  Sign in with Google
                </Button>
              </Box>
            ) : (
              // Register Form
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  variant="outlined"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                    }
                  }}
                />
                <TextField
                  fullWidth
                  label="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  error={!!errors.username}
                  helperText={errors.username}
                  variant="outlined"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                    }
                  }}
                />
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                  error={!!errors.password}
                  helperText={errors.password}
                  variant="outlined"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                    }
                  }}
                />
                <TextField
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  variant="outlined"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                    }
                  }}
                />
                <Button 
                  fullWidth 
                  variant="outlined" 
                  sx={{ 
                    mt: 1,
                    borderRadius: '12px',
                    py: 1.5,
                    fontWeight: 600
                  }} 
                  onClick={handleGoogleLogin}
                  >
                  Sign up with Google
                </Button>
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ flexDirection: "column", gap: 2, p: 3 }}>
            {activeTab === 0 ? (
              <Button 
                fullWidth 
                variant="contained" 
                onClick={handleLogin}
                sx={{
                  borderRadius: '12px',
                  py: 1.5,
                  fontWeight: 'bold',
                  fontSize: '1.1rem'
                }}
              >
                Login
              </Button>
            ) : (
              <Button 
                fullWidth 
                variant="contained" 
                onClick={handleRegister}
                sx={{
                  borderRadius: '12px',
                  py: 1.5,
                  fontWeight: 'bold',
                  fontSize: '1.1rem'
                }}
              >
                Create Account
              </Button>
            )}
            
            <Typography variant="body2" color="text.secondary" align="center">
              {activeTab === 0 ? "Don't have an account? " : "Already have an account? "}
              <Button 
                color="primary" 
                onClick={() => handleTabChange(null, activeTab === 0 ? 1 : 0)}
                sx={{ 
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
              >
                {activeTab === 0 ? "Sign up" : "Sign in"}
              </Button>
            </Typography>
          </DialogActions>
        </Dialog>
      </Router>
    </ThemeProvider>
  );
}

export default App;