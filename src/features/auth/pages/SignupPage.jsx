import React from 'react';
import { AuthLayout } from '../../../layouts/AuthLayout';

const SignupPage = () => {
  return <AuthLayout initialAuthOpen={true} initialAuthMode="signup" />;
};

export default SignupPage;
