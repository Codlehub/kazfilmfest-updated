// prisma/set-password.ts
// Смена пароля пользователя прямо в базе, например у админа из seed:
//   NEW_PASSWORD='длинный-пароль' npm run admin:password -- admin@kazfilmfest.kz
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = process.argv[2]
  const password = process.env.NEW_PASSWORD
  if (!email || !password || password.length < 12) {
    console.error("Использование: NEW_PASSWORD='пароль от 12 символов' npm run admin:password -- <email>")
    process.exit(1)
  }

  const user = await prisma.user.update({
    where: { email },
    data: { password: await bcrypt.hash(password, 12) },
  })
  console.log(`✅ Пароль обновлён: ${user.email}`)
}

main()
  .catch(e => { console.error(e.message); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
