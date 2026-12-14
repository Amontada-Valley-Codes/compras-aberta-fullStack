import Link from 'next/link'

interface TermsAcceptanceProps {
  checked: boolean
  error?: string
  onChange: (checked: boolean) => void
}

export const TermsAcceptance = ({ checked, error, onChange }: TermsAcceptanceProps) => (
  <div className='auth-terms-consent'>
    <label>
      <input
        type='checkbox'
        name='termsAccepted'
        checked={checked}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'terms-acceptance-error' : undefined}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        Li e aceito os <Link href='/termos' target='_blank'>Termos de Uso</Link> e a{' '}
        <Link href='/termos#privacidade' target='_blank'>Política de Privacidade</Link>.
      </span>
    </label>
    {error && <span id='terms-acceptance-error' className='auth-terms-error' role='alert'>{error}</span>}
  </div>
)
