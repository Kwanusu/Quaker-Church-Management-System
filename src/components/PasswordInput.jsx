import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function PasswordInput({ id, ...props }) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  const action = visible ? 'Hide password' : 'Show password'

  return (
    <div className="password-input">
      <input {...props} id={id} type={visible ? 'text' : 'password'} />
      <button type="button" aria-controls={id} aria-label={action} title={action}
        onClick={() => setVisible((value) => !value)}>
        <Icon size={19} aria-hidden="true" />
      </button>
    </div>
  )
}
