'use client';

import { useEffect } from 'react';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('GlobalError:', error);
    }, [error]);

    return (
        <html lang="vi">
            <body
                style={{
                    fontFamily:
                        'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple Color Emoji, Segoe UI Emoji',
                    padding: 24,
                }}
            >
                <h2 style={{ margin: 0, fontSize: 18 }}>Ứng dụng gặp lỗi khi tải</h2>
                <p style={{ marginTop: 8, color: '#444' }}>
                    Mở DevTools → Console để xem chi tiết. Nếu đây là lỗi quyền Firestore, ứng dụng sẽ hiển thị
                    toast thay vì trắng trang sau khi bạn deploy bản fix.
                </p>
                <button
                    onClick={() => reset()}
                    style={{
                        marginTop: 12,
                        padding: '10px 14px',
                        borderRadius: 8,
                        border: '1px solid #ddd',
                        cursor: 'pointer',
                    }}
                >
                    Thử lại
                </button>
            </body>
        </html>
    );
}
