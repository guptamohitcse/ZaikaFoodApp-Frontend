import React from 'react';
import { AuthLayout } from '../../../layouts/AuthLayout';

const LoginPage = () => {
  return <AuthLayout initialAuthOpen={false} initialAuthMode="login" />;
};

export default LoginPage;
