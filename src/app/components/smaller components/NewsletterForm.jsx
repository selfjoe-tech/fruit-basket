"use client";
import { useState } from "react";

export const NewsletterForm = () => {
const [email, setEmail] = useState('');
const [status, setStatus] = useState(null); // null | 'success' | 'error'


const handleSubmit = (e) => {
    e.preventDefault();
    // Simple validation
    if (!email || !email.includes('@')) {
    setStatus('error');
    return;
    }
    // Simulate submission result
    setStatus('success');
    setEmail('');
};


return (
<div className="max-w-sm">
    <h4 className="text-sm font-semibold text-gray-100 mb-4">Enter your email</h4>
    <form onSubmit={handleSubmit} className="flex items-start gap-3">
        <div className="flex-1">
            <label htmlFor="footer-email" className="sr-only">Email address</label>
            <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Subscribe"
                className="w-full px-3 py-2 rounded-md bg-gray-900 border border-gray-700 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
            <p className="text-xs text-gray-400 mt-2">By subscribing, you agree to our terms.</p>
            {status === 'error' && <p className="text-xs text-red-400 mt-1">Enter a valid email.</p>}
        </div>


        <div className="mt-2">
            <button
                type="submit"
                className="px-4 py-2 rounded-md border border-gray-700 bg-transparent text-sm text-gray-100 hover:bg-gray-800"
            >
                Subscribe
            </button>
        {status === 'success' && (
            <div className="mt-2 text-sm inline-block px-3 py-1 rounded-full bg-gray-800 text-green-300">Thank you for subscribing!</div>
        )}
        </div>
    </form>
</div>
);
};