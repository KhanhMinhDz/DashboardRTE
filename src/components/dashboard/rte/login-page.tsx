'use client';
import React, { useState, useEffect } from 'react';
import { School, LogIn, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

export const LoginPage = () => {
    const auth = useAuth();
    const [view, setView] = useState('welcome'); 
    const [countdown, setCountdown] = useState(10);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');


    useEffect(() => {
        const createAdminIfNotExists = async () => {
            if (!auth) return;
            try {
                await createUserWithEmailAndPassword(auth, 'rte.edu.vn@gmail.com', 'admin@');
                console.log('Admin user successfully created in Firebase Auth.');
            } catch (error: any) {
                if (error.code === 'auth/email-already-in-use') {
                    console.log('Admin user already exists in Firebase Auth.');
                } else {
                    console.error('An unexpected error occurred during admin user seeding:', error);
                }
            }
        };
        createAdminIfNotExists();
    }, [auth]);

    useEffect(() => {
        let timer: number | undefined;
        if (view === 'forgotSuccess') {
            setCountdown(10); 
            timer = window.setInterval(() => {
                setCountdown(prevCountdown => {
                    if (prevCountdown <= 1) {
                        clearInterval(timer);
                        setView('loginForm');
                        return 10;
                    }
                    return prevCountdown - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [view]);

    const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        if (!email || !password) {
            setError('Vui lòng nhập email và mật khẩu.');
            setIsLoading(false);
            return;
        }

        if (!auth) {
            setError('Dịch vụ xác thực chưa sẵn sàng, vui lòng thử lại sau.');
            setIsLoading(false);
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, password);
            // onAuthStateChanged in the provider will handle the redirect
        } catch (error: any) {
            if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                setError('Email hoặc mật khẩu không đúng. Vui lòng thử lại.');
            } else if (error.code === 'auth/too-many-requests') {
                setError('Quá nhiều yêu cầu đăng nhập. Vui lòng thử lại sau ít phút.');
            }
            else {
                setError('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
            }
            setIsLoading(false);
        }
    };

    const handleForgotSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccessMessage('');

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;

        if (!auth) {
            setError('Dịch vụ xác thực chưa sẵn sàng.');
            setIsLoading(false);
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            setSuccessMessage('Yêu cầu đã được gửi. Vui lòng kiểm tra email của bạn để được hướng dẫn thêm.');
            setView('forgotSuccess');
        } catch (error: any) {
            if (error.code === 'auth/user-not-found') {
                setError('Không tìm thấy người dùng với địa chỉ email này.');
            } else {
                setError('Đã có lỗi xảy ra khi gửi email. Vui lòng thử lại.');
            }
        } finally {
            setIsLoading(false);
        }
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-green-100 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md text-center animate-fade-in-up">
                <div className="inline-block p-4 bg-white rounded-2xl shadow-md border border-green-200">
                    <School className="text-green-700" size={48} />
                </div>
                <h1 className="mt-6 text-4xl font-bold text-green-900">
                    Chào mừng đến với RTE Education
                </h1>

                {view === 'welcome' && (
                    <>
                        <p className="mt-2 text-lg text-gray-600">
                            Hệ thống quản lý dành cho nhân viên và giáo viên.
                        </p>
                        <button 
                            onClick={() => setView('loginForm')} 
                            className="mt-8 inline-flex items-center gap-3 px-8 py-4 text-lg font-semibold text-white bg-[#16c94f] rounded-xl shadow-lg hover:bg-green-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-300"
                        >
                            <LogIn size={24} />
                            Đăng nhập
                        </button>
                    </>
                )}
                
                {view === 'loginForm' && (
                    <>
                        <p className="mt-2 text-lg text-gray-600">
                            Đăng nhập vào hệ thống quản lý của bạn.
                        </p>
                        <form onSubmit={handleLoginSubmit} className="mt-8 space-y-4 text-left">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Địa chỉ Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    required
                                    placeholder="email@example.com"
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                                    onChange={() => setError('')}
                                />
                            </div>
                             <div>
                                <div className="flex justify-between">
                                    <label htmlFor="password"className="block text-sm font-medium text-gray-700">Mật khẩu</label>
                                    <button onClick={(e) => {e.preventDefault(); setView('forgotPassword'); setError('');}} className="text-sm text-green-600 hover:text-green-500">Quên mật khẩu?</button>
                                </div>
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    required
                                    placeholder="••••••••"
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                                    onChange={() => setError('')}
                                />
                            </div>
                            {error && <p className="text-sm text-red-600 pt-2 text-center">{error}</p>}
                            <button 
                                type="submit"
                                disabled={isLoading}
                                className="w-full mt-4 inline-flex items-center justify-center gap-3 px-8 py-3 text-lg font-semibold text-white bg-[#16c94f] rounded-xl shadow-lg hover:bg-green-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-300 disabled:bg-gray-400"
                            >
                                {isLoading ? <Loader2 size={24} className="animate-spin" /> : <LogIn size={24} />}
                                {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                            </button>
                        </form>
                    </>
                )}
                
                {view === 'forgotPassword' && (
                    <>
                        <p className="mt-2 text-lg text-gray-600">
                           Nhập email của bạn để lấy lại mật khẩu.
                        </p>
                        <form onSubmit={handleForgotSubmit} className="mt-8 space-y-4 text-left">
                             <div>
                                <label htmlFor="forgot-email" className="block text-sm font-medium text-gray-700">Địa chỉ Email</label>
                                <input type="email" id="forgot-email" name="email" required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" onChange={() => setError('')}/>
                            </div>
                            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                            <button type="submit" disabled={isLoading} className="w-full mt-4 inline-flex items-center justify-center gap-3 px-8 py-3 text-lg font-semibold text-white bg-[#16c94f] rounded-xl shadow-lg hover:bg-green-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-300 disabled:bg-gray-400">
                                {isLoading ? <Loader2 size={20} className="animate-spin"/> : 'Gửi yêu cầu'}
                            </button>
                            <button type="button" onClick={() => { setView('loginForm'); setError(''); }} className="w-full text-center text-sm text-green-600 hover:text-green-500">Quay lại Đăng nhập</button>
                        </form>
                    </>
                )}

                {view === 'forgotSuccess' && (
                    <div className="mt-8">
                        <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
                        <h2 className="mt-4 text-2xl font-semibold text-gray-900">Yêu cầu đã được gửi</h2>
                        <p className="mt-2 text-gray-600">{successMessage}</p>
                        <p className="mt-4 text-sm text-gray-500">Sẽ tự động quay lại sau {countdown} giây...</p>
                    </div>
                )}
            </div>
        </div>
    );
};
