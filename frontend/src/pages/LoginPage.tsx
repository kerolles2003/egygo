import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useLogin } from '../hooks/queries/useAuthQueries';
import { useAuth } from '../features/auth/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import type { LoginRequest } from '../types';
import { AlertCircle } from 'lucide-react';

export const LoginPage = () => {
    const { register, handleSubmit, formState: { errors } } = useForm<LoginRequest>();
    const loginMutation = useLogin();
    const { login } = useAuth();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState<string | null>(null);

    const onSubmit = async (data: LoginRequest) => {
        setServerError(null);
        try {
            // authService.login returns response.data directly
            const response = await loginMutation.mutateAsync(data);

            console.log('Login response:', response);

            // Check if response has success property directly
            if (response && response.success) {
                login(response.data);
                navigate('/');
            } else {
                // Handle case where success is false but no error was thrown
                setServerError(response?.message || 'Login failed. Please check your credentials.');
            }
        } catch (error: any) {
            console.error('Login failed', error);
            const message = error.response?.data?.message || error.message || 'An error occurred during login';
            setServerError(message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md" title="Sign in to your account">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <Input
                        label="Email Address"
                        type="email"
                        {...register('email', { required: 'Email is required' })}
                        error={errors.email?.message}
                        placeholder="you@example.com"
                    />

                    <Input
                        label="Password"
                        type="password"
                        {...register('password', { required: 'Password is required' })}
                        error={errors.password?.message}
                        placeholder="••••••••"
                    />

                    {serverError && (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center text-red-600 text-sm">
                            <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                            {serverError}
                        </div>
                    )}

                    <Button
                        type="submit"
                        fullWidth
                        isLoading={loginMutation.isPending}
                    >
                        Sign in
                    </Button>

                    <div className="text-center text-sm">
                        <span className="text-gray-600">Don't have an account? </span>
                        <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
                            Register now
                        </Link>
                    </div>
                </form>
            </Card>
        </div>
    );
};
