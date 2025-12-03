import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useVerifyOTP, useResendOTP } from '../hooks/queries/useAuthQueries';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';

export const VerifyEmailPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email;

    const [otp, setOtp] = useState('');
    const verifyOTP = useVerifyOTP();
    const resendOTP = useResendOTP();

    if (!email) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <Card className="w-full max-w-md text-center">
                    <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
                    <p className="text-gray-600 mb-4">No email found to verify. Please register first.</p>
                    <Button onClick={() => navigate('/register')}>Go to Register</Button>
                </Card>
            </div>
        );
    }

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await verifyOTP.mutateAsync({ email, otp });
            // On success, redirect to login
            navigate('/login', { state: { message: 'Email verified successfully! Please login.' } });
        } catch {
            // Error handled by hook/toast usually, but we can show inline if needed
        }
    };

    const handleResend = async () => {
        try {
            await resendOTP.mutateAsync({ email });
            alert('OTP resent successfully!');
        } catch {
            // Error handled by hook
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md" title="Verify Your Email">
                <p className="text-sm text-gray-600 mb-6">
                    We have sent a verification code to <strong>{email}</strong>. Please enter it below.
                </p>

                <form onSubmit={handleVerify} className="space-y-6">
                    <Input
                        label="Verification Code"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter 4-digit code"
                        maxLength={4}
                        required
                        pattern="[0-9]{4}"
                        inputMode="numeric"
                    />

                    <div className="flex flex-col space-y-3">
                        <Button
                            type="submit"
                            isLoading={verifyOTP.isPending}
                            fullWidth
                        >
                            Verify Email
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleResend}
                            isLoading={resendOTP.isPending}
                            fullWidth
                        >
                            Resend Code
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};
