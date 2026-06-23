import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seeding database...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Seed Collaborator Budi (Approved)
  const budi = await prisma.user.upsert({
    where: { email: 'budi@tanaman.com' },
    update: {},
    create: {
      username: 'collab_budi',
      email: 'budi@tanaman.com',
      password: hashedPassword,
      role: Role.COLLABORATOR,
      isApproved: true,
    },
  });
  console.log('Seeded collaborator:', budi.username);

  // 2. Seed Collaborator Siti (Approved)
  const siti = await prisma.user.upsert({
    where: { email: 'siti@tanaman.com' },
    update: {},
    create: {
      username: 'collab_siti',
      email: 'siti@tanaman.com',
      password: hashedPassword,
      role: Role.COLLABORATOR,
      isApproved: true,
    },
  });
  console.log('Seeded collaborator:', siti.username);

  // Clear existing plants to ensure clean 11 plants
  await prisma.plant.deleteMany();
  console.log('Cleared existing plants.');

  // Plants list data
  const plantsData = [
    {
      name: 'Lidah Buaya (Aloe Vera)',
      category: 'Tanaman Obat',
      description: 'Lidah buaya adalah spesies tumbuhan dengan daun berdaging tebal dari genus Aloe. Tumbuhan ini bersifat menahun, berasal dari Jazirah Arab, dan tanaman liarnya telah menyebar ke kawasan tropis, semi-tropis, dan kering di berbagai belahan dunia. Sangat berkhasiat untuk penyembuhan luka, luka bakar, perawatan kulit, dan sebagai suplemen nutrisi tubuh.',
      photoUrl: 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&w=600&q=80',
      creatorId: budi.id,
    },
    {
      name: 'Jahe Merah (Zingiber officinale var. rubrum)',
      category: 'Tanaman Obat',
      description: 'Jahe merah memiliki rimpang berwarna jingga muda hingga merah. Jahe ini memiliki rasa yang jauh lebih pedas dibandingkan jahe biasa dan sering digunakan sebagai bahan utama jamu tradisional karena kaya akan minyak atsiri dan gingerol untuk menghangatkan tubuh, melancarkan sirkulasi darah, serta meningkatkan imun.',
      photoUrl: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
      creatorId: budi.id,
    },
    {
      name: 'Kunyit (Curcuma longa)',
      category: 'Tanaman Obat',
      description: 'Kunyit adalah tanaman rempah-rempah yang menghasilkan zat pewarna kuning alami curcumin. Selain sebagai bumbu dapur, kunyit berkhasiat sebagai anti-inflamasi, antioksidan kuat, membantu menyehatkan pencernaan, mencegah infeksi, dan meredakan nyeri sendi.',
      photoUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
      creatorId: siti.id,
    },
    {
      name: 'Daun Mint (Mentha piperita)',
      category: 'Tanaman Obat',
      description: 'Daun mint dikenal karena aroma mentolnya yang segar dan menenangkan. Tanaman ini sangat mudah tumbuh di tempat lembap dan sering diseduh sebagai teh untuk membantu meredakan perut kembung, meringankan sakit kepala, mengatasi flu, serta menyegarkan nafas.',
      photoUrl: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=600&q=80',
      creatorId: budi.id,
    },
    {
      name: 'Lavender (Lavandula angustifolia)',
      category: 'Tanaman Hias',
      description: 'Lavender adalah tumbuhan berbunga ungu menawan yang terkenal karena minyak esensialnya yang sangat menenangkan. Aromanya dipercaya dapat meredakan kecemasan, mengatasi insomnia, memberikan efek relaksasi, dan sering ditanam sebagai pengusir nyamuk alami.',
      photoUrl: 'https://images.unsplash.com/photo-1528183429752-a97d0bf99b5a?auto=format&fit=crop&w=600&q=80',
      creatorId: siti.id,
    },
    {
      name: 'Mawar Merah (Rosa)',
      category: 'Tanaman Hias',
      description: 'Mawar merah adalah simbol keindahan universal dengan kelopak berduri yang harum. Membutuhkan sinar matahari penuh untuk mekar dengan indah dan penyiraman teratur pada bagian tanah agar terhindar dari jamur daun. Sangat disukai sebagai pajangan luar ruangan.',
      photoUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
      creatorId: budi.id,
    },
    {
      name: 'Melati Putih (Jasminum sambac)',
      category: 'Tanaman Hias',
      description: 'Melati putih adalah bunga nasional Indonesia yang melambangkan kesucian dan keanggunan. Aromanya yang harum semerbak sangat kuat di malam hari, sering digunakan sebagai bahan campuran teh wangi, wewangian aromaterapi, serta pelengkap ritual adat.',
      photoUrl: 'https://images.unsplash.com/photo-1508717272800-9fff97da7e8f?auto=format&fit=crop&w=600&q=80',
      creatorId: siti.id,
    },
    {
      name: 'Rosemary (Salvia rosmarinus)',
      category: 'Bumbu Dapur',
      description: 'Rosemary adalah tanaman herbal mediterania berdaun jarum dengan aroma khas yang harum kuat. Sangat populer sebagai bumbu steak daging serta mengandung senyawa asam rosmarinik yang baik untuk meningkatkan memori otak dan konsentrasi.',
      photoUrl: 'https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&w=600&q=80',
      creatorId: budi.id,
    },
    {
      name: 'Selasih / Basil (Ocimum basilicum)',
      category: 'Bumbu Dapur',
      description: 'Kemangi atau basil memiliki daun hijau segar beraroma manis mint-adas manis. Daunnya kaya vitamin K dan zat besi, sering digunakan segar dalam hidangan pasta, salad, sup, serta sebagai lalapan tradisional pelengkap masakan Indonesia.',
      photoUrl: 'https://images.unsplash.com/photo-1618386230353-3631c1ca65db?auto=format&fit=crop&w=600&q=80',
      creatorId: siti.id,
    },
    {
      name: 'Anggrek Bulan (Phalaenopsis amabilis)',
      category: 'Tanaman Hias',
      description: 'Anggrek Bulan adalah salah satu bunga pesona Indonesia dengan kelopak putih lebar yang anggun. Tanaman ini bersifat epifit dan tumbuh subur di bawah naungan pohon atau tempat berkelembapan sedang tanpa paparan sinar matahari langsung.',
      photoUrl: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=600&q=80',
      creatorId: budi.id,
    },
    {
      name: 'Monstera Adansonii (Janda Bolong)',
      category: 'Tanaman Hias',
      description: 'Monstera adansonii dicirikan oleh lubang-lubang alami pada daunnya yang berbentuk oval. Tanaman merambat ini sangat populer sebagai tanaman hias indoor karena bentuknya yang unik, dapat menjernihkan udara, serta kemudahan perawatannya.',
      photoUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=600&q=80',
      creatorId: siti.id,
    }
  ];

  for (const plant of plantsData) {
    const createdPlant = await prisma.plant.create({
      data: plant,
    });
    console.log('Seeded plant:', createdPlant.name);
  }

  console.log('Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
