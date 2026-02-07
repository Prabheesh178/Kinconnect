import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase/config';
import { Button, Spin, Typography, Card } from 'antd';

const { Title, Paragraph } = Typography;

const ProtectedRoute = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleLogin = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Login failed", error);
        }
    };

    if (loading) {
        return <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}><Spin size="large" /></div>;
    }

    if (!user) {
        return (
            <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f0f2f5' }}>
                <Card style={{ width: 400, textAlign: 'center' }}>
                    <Title level={3} style={{ color: '#D32F2F' }}>Caregiver Access</Title>
                    <Paragraph>Please sign in to verify you are a family member.</Paragraph>
                    <Button type="primary" size="large" onClick={handleLogin} style={{ width: '100%', marginBottom: 16 }}>
                        Sign in with Google
                    </Button>
                    <Button size="large" onClick={() => setUser({ uid: 'guest', displayName: 'Guest Caregiver' })} style={{ width: '100%' }}>
                        Enter as Guest (Skip Login)
                    </Button>
                </Card>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;
