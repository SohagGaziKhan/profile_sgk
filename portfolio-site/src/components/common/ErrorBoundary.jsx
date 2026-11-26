import { Component } from 'react';

/** Keeps one broken component from blanking the whole site. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error) { console.error('Render error:', error); }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="grid min-h-screen place-items-center bg-ink p-8 text-center text-white" role="alert">
        <div>
          <h1 className="font-heading text-4xl uppercase">Something went <span className="text-ember">wrong.</span></h1>
          <p className="mt-3 text-muted">Please reload the page. If the problem continues, try again later.</p>
          <a href="/" className="accent-button mt-6">Back to home</a>
        </div>
      </main>
    );
  }
}
