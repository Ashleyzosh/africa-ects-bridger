import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onConverterClick?: () => void;
  onHowItWorksClick?: () => void;
}

export const Header = ({ onConverterClick, onHowItWorksClick }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isMatcherPage = location.pathname === '/university-matcher';

  const goToConverter = () => {
    if (onConverterClick) onConverterClick();
    else window.location.href = '/#converter';
  };

  const goToHowItWorks = () => {
    if (onHowItWorksClick) onHowItWorksClick();
    else window.location.href = '/#how-it-works';
  };

  const handleNavClick = (callback: () => void) => {
    callback();
    setIsMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <GraduationCap className="h-7 w-7 text-primary" />
            <span className="font-bold text-lg">Grades to ECTS</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            <button
              onClick={goToConverter}
              className="text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              Converter
            </button>
            <Link
              to="/university-matcher"
              aria-current={isMatcherPage ? 'page' : undefined}
              className={cn(
                'hover:text-foreground transition-colors font-medium',
                isMatcherPage ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              University Matcher
            </Link>
            <button
              onClick={goToHowItWorks}
              className="text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              How It Works
            </button>
            <Button onClick={goToConverter} size="sm">
              Get Started
            </Button>
          </nav>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-foreground hover:bg-muted rounded-lg transition-colors"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        <div
          className={cn(
            'md:hidden overflow-hidden transition-all duration-300 ease-in-out',
            isMenuOpen ? 'max-h-96 pb-4' : 'max-h-0'
          )}
        >
          <nav className="flex flex-col gap-2 pt-2" aria-label="Mobile navigation">
            <button
              onClick={() => handleNavClick(goToConverter)}
              className="text-left px-4 py-3 text-foreground hover:bg-muted rounded-lg transition-colors font-medium"
            >
              Converter
            </button>
            <Link
              to="/university-matcher"
              onClick={() => setIsMenuOpen(false)}
              aria-current={isMatcherPage ? 'page' : undefined}
              className={cn(
                'px-4 py-3 hover:bg-muted rounded-lg transition-colors font-medium',
                isMatcherPage ? 'text-primary bg-accent/50' : 'text-foreground'
              )}
            >
              University Matcher
            </Link>
            <button
              onClick={() => handleNavClick(goToHowItWorks)}
              className="text-left px-4 py-3 text-foreground hover:bg-muted rounded-lg transition-colors font-medium"
            >
              How It Works
            </button>
            <div className="px-4 pt-2">
              <Button onClick={() => handleNavClick(goToConverter)} className="w-full">
                Get Started
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};
