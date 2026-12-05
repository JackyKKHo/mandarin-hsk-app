import { Link } from 'react-router-dom'

/** Copyright line with links to the legal pages. */
export default function LegalFooter() {
  return (
    <footer className="legal-footer">
      <span>© {new Date().getFullYear()} Mandarin Daily. All rights reserved.</span>
      <Link to="/terms">Terms of use</Link>
      <Link to="/privacy">Privacy policy</Link>
    </footer>
  )
}
