import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useRegister } from '../hooks/queries/useAuthQueries';
import type { RegisterRequest } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';

export const RegisterPage = () => {
    const { register, handleSubmit, formState: { errors } } = useForm<RegisterRequest>();
    const registerMutation = useRegister();
    const navigate = useNavigate();

    const onSubmit = async (data: RegisterRequest) => {
        try {
            await registerMutation.mutateAsync(data);
            // Navigate to verify email page with email in state
            navigate('/verify-email', { state: { email: data.email } });
        } catch (error) {
            // Error is handled by the mutation hook (likely showing a toast)
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md" title="Create an Account">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <Input
                        label="Full Name"
                        {...register('name', { required: 'Name is required' })}
                        error={errors.name?.message}
                        placeholder="John Doe"
                    />

                    <Input
                        label="Email Address"
                        type="email"
                        {...register('email', {
                            required: 'Email is required',
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: "Invalid email address"
                            }
                        })}
                        error={errors.email?.message}
                        placeholder="you@example.com"
                    />

                    <Input
                        label="Password"
                        type="password"
                        {...register('password', {
                            required: 'Password is required',
                            minLength: { value: 6, message: 'Password must be at least 6 characters' }
                        })}
                        error={errors.password?.message}
                        placeholder="••••••••"
                    />

                    <Input
                        label="Phone Number"
                        type="tel"
                        {...register('phone', { required: 'Phone number is required' })}
                        error={errors.phone?.message}
                        placeholder="+1234567890"
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">I want to be a</label>
                        <select
                            {...register('role')}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
                        >
                            <option value="tourist">Tourist</option>
                            <option value="guide">Guide</option>
                        </select>
                    </div>

                    <Button
                        type="submit"
                        fullWidth
                        isLoading={registerMutation.isPending}
                    >
                        Register
                    </Button>

                    <div className="text-center text-sm">
                        <span className="text-gray-600">Already have an account? </span>
                        <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                            Sign in
                        </Link>
                    </div>
                </form>
            </Card>
        </div>
    );
};
