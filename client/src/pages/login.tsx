import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, AlertCircle, Loader2, Check } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import classroomBg from "@assets/generated_images/modern_classroom_with_projector.png";

interface ValidationError {
  email?: string;
  password?: string;
  username?: string;
  fullName?: string;
}

const DEMO_ACCOUNTS = [
  { email: "admin@classroom.edu", password: "password123", role: "Admin" },
  { email: "teacher@classroom.edu", password: "password123", role: "Teacher" },
  { email: "student@classroom.edu", password: "password123", role: "Student" },
];

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, user } = useAuth();
  const [error, setError] = useState("");
  const [loginErrors, setLoginErrors] = useState<ValidationError>({});
  const [registerErrors, setRegisterErrors] = useState<ValidationError>({});
  const [showDemo, setShowDemo] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    email: "",
    password: "",
    username: "",
    fullName: "",
  });

  // Auto-redirect if already authenticated
  useEffect(() => {
    if (user) {
      setLocation(user.role === "admin" ? "/admin" : "/");
    }
  }, [user, setLocation]);

  const validateLoginForm = (): boolean => {
    const errors: ValidationError = {};
    
    if (!loginForm.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.email)) {
      errors.email = "Please enter a valid email";
    }
    
    if (!loginForm.password.trim()) {
      errors.password = "Password is required";
    } else if (loginForm.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRegisterForm = (): boolean => {
    const errors: ValidationError = {};
    
    if (!registerForm.fullName.trim()) {
      errors.fullName = "Full name is required";
    }
    
    if (!registerForm.username.trim()) {
      errors.username = "Username is required";
    } else if (registerForm.username.length < 3) {
      errors.username = "Username must be at least 3 characters";
    }
    
    if (!registerForm.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.email)) {
      errors.email = "Please enter a valid email";
    }
    
    if (!registerForm.password.trim()) {
      errors.password = "Password is required";
    } else if (registerForm.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    setRegisterErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const loginMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/auth/login", data);
    },
    onSuccess: (data: any) => {
      login(data.token, data.user);
      setLocation(data.user.role === "admin" ? "/admin" : "/");
    },
    onError: (error: any) => {
      const errorMsg = error.message || "Login failed. Please check your credentials.";
      setError(errorMsg.includes("401") || errorMsg.includes("Invalid") ? 
        "Invalid email or password" : 
        errorMsg);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/auth/register", data);
    },
    onSuccess: (data: any) => {
      login(data.token, data.user);
      setLocation(data.user.role === "admin" ? "/admin" : "/");
    },
    onError: (error: any) => {
      const errorMsg = error.message || "Registration failed. Please try again.";
      setError(errorMsg.includes("already") ? 
        "Email or username already registered" : 
        errorMsg);
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (validateLoginForm()) {
      loginMutation.mutate(loginForm);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (validateRegisterForm()) {
      registerMutation.mutate(registerForm);
    }
  };

  const fillDemoCredentials = (email: string, password: string) => {
    setLoginForm({ email, password });
    setLoginErrors({});
    setError("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src={classroomBg}
          alt="Classroom background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/70" />
      </div>

      <div className="relative z-10 w-full max-w-md px-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
            <GraduationCap className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Resource Tracker</h1>
          <p className="text-white/90">Vision Edition - Classroom Management System</p>
        </div>

        <Card className="backdrop-blur-md bg-card/95">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome</CardTitle>
            <CardDescription>Sign in to manage classroom resources</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login" data-testid="tab-login">Login</TabsTrigger>
                <TabsTrigger value="register" data-testid="tab-register">Register</TabsTrigger>
              </TabsList>

              {error && (
                <Alert variant="destructive" className="mb-4" data-testid="alert-error">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className={loginErrors.email ? "text-destructive" : ""}>
                      Email {loginErrors.email && <span className="text-destructive">*</span>}
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={loginForm.email}
                      onChange={(e) => {
                        setLoginForm({ ...loginForm, email: e.target.value });
                        if (loginErrors.email) setLoginErrors({ ...loginErrors, email: undefined });
                      }}
                      disabled={loginMutation.isPending}
                      className={loginErrors.email ? "border-destructive" : ""}
                      data-testid="input-login-email"
                    />
                    {loginErrors.email && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {loginErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className={loginErrors.password ? "text-destructive" : ""}>
                      Password {loginErrors.password && <span className="text-destructive">*</span>}
                    </Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      value={loginForm.password}
                      onChange={(e) => {
                        setLoginForm({ ...loginForm, password: e.target.value });
                        if (loginErrors.password) setLoginErrors({ ...loginErrors, password: undefined });
                      }}
                      disabled={loginMutation.isPending}
                      className={loginErrors.password ? "border-destructive" : ""}
                      data-testid="input-login-password"
                    />
                    {loginErrors.password && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {loginErrors.password}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loginMutation.isPending || Object.keys(loginErrors).length > 0}
                    data-testid="button-login-submit"
                  >
                    {loginMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowDemo(!showDemo)}
                    data-testid="button-show-demo"
                  >
                    {showDemo ? "Hide" : "Show"} Demo Accounts
                  </Button>

                  {showDemo && (
                    <div className="space-y-2 p-3 bg-muted rounded-lg">
                      <p className="text-xs font-medium text-muted-foreground">Test Accounts</p>
                      {DEMO_ACCOUNTS.map((account) => (
                        <button
                          key={account.email}
                          type="button"
                          onClick={() => fillDemoCredentials(account.email, account.password)}
                          className="w-full text-left p-2 text-xs rounded border border-border hover:bg-accent transition-colors"
                          data-testid={`button-demo-${account.role.toLowerCase()}`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{account.email}</p>
                              <p className="text-muted-foreground">pass: {account.password}</p>
                            </div>
                            <Badge variant="secondary">{account.role}</Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-fullname" className={registerErrors.fullName ? "text-destructive" : ""}>
                      Full Name {registerErrors.fullName && <span className="text-destructive">*</span>}
                    </Label>
                    <Input
                      id="register-fullname"
                      placeholder="John Doe"
                      value={registerForm.fullName}
                      onChange={(e) => {
                        setRegisterForm({ ...registerForm, fullName: e.target.value });
                        if (registerErrors.fullName) setRegisterErrors({ ...registerErrors, fullName: undefined });
                      }}
                      disabled={registerMutation.isPending}
                      className={registerErrors.fullName ? "border-destructive" : ""}
                      data-testid="input-register-fullname"
                    />
                    {registerErrors.fullName && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {registerErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-username" className={registerErrors.username ? "text-destructive" : ""}>
                      Username {registerErrors.username && <span className="text-destructive">*</span>}
                    </Label>
                    <Input
                      id="register-username"
                      placeholder="johndoe"
                      value={registerForm.username}
                      onChange={(e) => {
                        setRegisterForm({ ...registerForm, username: e.target.value });
                        if (registerErrors.username) setRegisterErrors({ ...registerErrors, username: undefined });
                      }}
                      disabled={registerMutation.isPending}
                      className={registerErrors.username ? "border-destructive" : ""}
                      data-testid="input-register-username"
                    />
                    {registerErrors.username && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {registerErrors.username}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email" className={registerErrors.email ? "text-destructive" : ""}>
                      Email {registerErrors.email && <span className="text-destructive">*</span>}
                    </Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={registerForm.email}
                      onChange={(e) => {
                        setRegisterForm({ ...registerForm, email: e.target.value });
                        if (registerErrors.email) setRegisterErrors({ ...registerErrors, email: undefined });
                      }}
                      disabled={registerMutation.isPending}
                      className={registerErrors.email ? "border-destructive" : ""}
                      data-testid="input-register-email"
                    />
                    {registerErrors.email && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {registerErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password" className={registerErrors.password ? "text-destructive" : ""}>
                      Password {registerErrors.password && <span className="text-destructive">*</span>}
                    </Label>
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="Create a password (min 6 characters)"
                      value={registerForm.password}
                      onChange={(e) => {
                        setRegisterForm({ ...registerForm, password: e.target.value });
                        if (registerErrors.password) setRegisterErrors({ ...registerErrors, password: undefined });
                      }}
                      disabled={registerMutation.isPending}
                      className={registerErrors.password ? "border-destructive" : ""}
                      data-testid="input-register-password"
                    />
                    {registerErrors.password && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {registerErrors.password}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={registerMutation.isPending || Object.keys(registerErrors).length > 0}
                    data-testid="button-register-submit"
                  >
                    {registerMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-white/70 text-sm mt-6">
          Efficiently manage classroom resources with real-time tracking
        </p>
      </div>
    </div>
  );
}
