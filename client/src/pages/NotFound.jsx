import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
      <div className="p-4 glass rounded-full text-amber-300 mb-6 border border-amber-400/30">
        <AlertCircle size={46} />
      </div>
      <h1 className="text-4xl font-display font-extrabold text-gold-gradient mb-2">
        Page Not Found
      </h1>
      <p className="text-emerald-200/75 text-sm max-w-sm mb-8 leading-relaxed">
        The requested sanctuary route does not exist or has been relocated.
      </p>
      <Link to="/">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
};

export default NotFound;
