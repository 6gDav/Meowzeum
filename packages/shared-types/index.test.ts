import { describe, it, expect } from 'vitest'
import {
  RegistrationInputSchema,
  LoginInputSchema,
  SessionJWTSchema,
  UpdateProfileInputSchema
} from './index'

const validRegistration = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane.doe@company.com',
  password: 'Str0ngP@ssw0rd!',
  passwordConfirm: 'Str0ngP@ssw0rd!'
}

const issuesOf = (result: { success: boolean; error?: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } } }) =>
  result.error!.flatten().fieldErrors

///registration
describe('RegistrationInputSchema', () => {
  it('Accepts a valid registration', () => {
    expect(RegistrationInputSchema.safeParse(validRegistration).success).toBe(true)
  })

  it('Requires every field', () => {
    const result = RegistrationInputSchema.safeParse({})

    expect(result.success).toBe(false)
    expect(Object.keys(issuesOf(result))).toEqual(
      expect.arrayContaining(['firstName', 'lastName', 'email', 'password', 'passwordConfirm'])
    )
  })

  it('Rejects empty names', () => {
    expect(RegistrationInputSchema.safeParse({ ...validRegistration, firstName: '' }).success).toBe(false)
    expect(RegistrationInputSchema.safeParse({ ...validRegistration, lastName: '' }).success).toBe(false)
  })

  it('Rejects an invalid email with the error message', () => {
    const result = RegistrationInputSchema.safeParse({ ...validRegistration, email: 'not-an-email' })

    expect(issuesOf(result).email).toContain('Invalid email address')
  })

  it('Rejects a password shorter than 8 characters', () => {
    const result = RegistrationInputSchema.safeParse({ ...validRegistration, password: '1234567', passwordConfirm: '1234567' })

    expect(issuesOf(result).password).toContain('Password must be at least 8 characters')
  })

  it('Accepts a password with exactly 8 characters', () => {
    expect(RegistrationInputSchema.safeParse({ ...validRegistration, password: '12345678', passwordConfirm: '12345678' }).success).toBe(true)
  })

  it('Rejects different passwords on the confirm field', () => {
    const result = RegistrationInputSchema.safeParse({ ...validRegistration, passwordConfirm: 'Different123!' })

    expect(issuesOf(result).passwordConfirm).toContain('Passwords do not match')
  })

  it('Rejects names with only spaces', () => {
    expect(RegistrationInputSchema.safeParse({ ...validRegistration, firstName: '   ' }).success).toBe(false)
    expect(RegistrationInputSchema.safeParse({ ...validRegistration, lastName: '   ' }).success).toBe(false)
  })

  it('Trims the names', () => {
    const result = RegistrationInputSchema.parse({ ...validRegistration, firstName: '  Jane ', lastName: ' Doe  ' })

    expect(result.firstName).toBe('Jane')
    expect(result.lastName).toBe('Doe')
  })

  it('Rejects non string values', () => {
    expect(RegistrationInputSchema.safeParse({ ...validRegistration, firstName: 123 }).success).toBe(false)
  })
})

///login
describe('LoginInputSchema', () => {
  it('Accepts a valid login', () => {
    expect(LoginInputSchema.safeParse({ email: 'jane.doe@company.com', password: 'x' }).success).toBe(true)
  })

  it('Requires the email and the password', () => {
    const result = LoginInputSchema.safeParse({})

    expect(Object.keys(issuesOf(result))).toEqual(expect.arrayContaining(['email', 'password']))
  })

  it('Rejects an invalid email', () => {
    expect(LoginInputSchema.safeParse({ email: 'not-an-email', password: 'x' }).success).toBe(false)
  })

  it('Rejects an empty password', () => {
    const result = LoginInputSchema.safeParse({ email: 'jane.doe@company.com', password: '' })

    expect(issuesOf(result).password).toContain('Password is required')
  })

  it('Does not check the length of the password', () => {
    expect(LoginInputSchema.safeParse({ email: 'jane.doe@company.com', password: '1' }).success).toBe(true)
  })

  it('Rejects a password which is not a string', () => {
    expect(LoginInputSchema.safeParse({ email: 'jane.doe@company.com', password: 12345 }).success).toBe(false)
  })
})

///session
describe('SessionJWTSchema', () => {
  const session = { firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@company.com' }

  it('Accepts a session without an avatar', () => {
    expect(SessionJWTSchema.safeParse(session).success).toBe(true)
  })

  it('Accepts a string, a null or a missing avatar', () => {
    expect(SessionJWTSchema.safeParse({ ...session, avatar: 'AQID' }).success).toBe(true)
    expect(SessionJWTSchema.safeParse({ ...session, avatar: null }).success).toBe(true)
  })

  it('Removes the unknown fields like the id and the password hash', () => {
    const result = SessionJWTSchema.parse({ ...session, id: 3, password_hash: 'secret' })

    expect(result).toEqual(session)
  })

  it('Rejects a session with an invalid email', () => {
    expect(SessionJWTSchema.safeParse({ ...session, email: 'nope' }).success).toBe(false)
  })

  it('Rejects a session without a name', () => {
    expect(SessionJWTSchema.safeParse({ email: session.email }).success).toBe(false)
  })
})

///profile update
describe('UpdateProfileInputSchema', () => {
  const update = { firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@company.com' }

  it('Accepts an update without a password', () => {
    expect(UpdateProfileInputSchema.safeParse(update).success).toBe(true)
  })

  it('Accepts an update with a new password', () => {
    expect(UpdateProfileInputSchema.safeParse({ ...update, password: '12345678' }).success).toBe(true)
  })

  it('Rejects a too short new password', () => {
    expect(UpdateProfileInputSchema.safeParse({ ...update, password: '1234567' }).success).toBe(false)
  })

  it('Trims the names and the email', () => {
    const result = UpdateProfileInputSchema.parse({ firstName: '  Jane ', lastName: ' Doe  ', email: '  jane.doe@company.com ' })

    expect(result).toEqual(update)
  })

  it('Changes the email to lowercase', () => {
    expect(UpdateProfileInputSchema.parse({ ...update, email: 'Jane.DOE@Company.com' }).email).toBe('jane.doe@company.com')
  })

  it('Rejects names with only spaces', () => {
    expect(UpdateProfileInputSchema.safeParse({ ...update, firstName: '   ' }).success).toBe(false)
    expect(UpdateProfileInputSchema.safeParse({ ...update, lastName: '   ' }).success).toBe(false)
  })

  it('Rejects an invalid email', () => {
    expect(UpdateProfileInputSchema.safeParse({ ...update, email: 'not-an-email' }).success).toBe(false)
  })
})
