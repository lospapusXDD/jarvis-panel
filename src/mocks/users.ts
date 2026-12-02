import type { User } from '../types'

export const demoUsers: User[] = [
  {
    id: 'u-camila',
    email: 'jefe@demo.com',
    name: 'Camila Restrepo',
    role: 'jefe',
    avatarInitials: 'CR',
  },
  {
    id: 'u-andres',
    email: 'empleado@demo.com',
    name: 'Andrés Molina',
    role: 'empleado',
    avatarInitials: 'AM',
    employeeId: 'e-andres',
  },
]
