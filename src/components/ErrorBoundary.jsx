import { Component } from 'react';

// Keeps one broken page (or a failed lazy-load) from blanking the whole app.
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('CodeCoach crashed:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid h-full min-h-64 place-items-center p-6 text-center">
        <div>
          <p className="text-lg font-semibold">Something went wrong on this page.</p>
          <p className="mt-1 text-sm text-muted">{String(this.state.error.message ?? this.state.error)}</p>
          <a href="#/" onClick={() => this.setState({ error: null })} className="mt-4 inline-block text-sm font-medium text-accent-ink hover:underline">
            Back to home
          </a>
        </div>
      </div>
    );
  }
}
