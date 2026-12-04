import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const MATERIALS_DIR = path.join(process.cwd(), 'public', 'materials');

type VoicePart = 'soprano' | 'contralto' | 'tenor' | 'baixo' | 'baritono' | 'todos' | 'solo' | 'guia';

const VOICE_KEYWORDS: Record<string, VoicePart> = {
  SOPRANO: 'soprano',
  CONTRALTO: 'contralto',
  TENOR: 'tenor',
  BAIXO: 'baixo',
  BARITONO: 'baritono',
  BARÍTONOS: 'baritono',
  GRAVES: 'baixo',
  GUIA: 'guia',
  SOLO: 'solo',
  TODOS: 'todos',
};

function detectVoicePart(fileName: string): VoicePart | null {
  const upper = fileName.toUpperCase();
  for (const [keyword, part] of Object.entries(VOICE_KEYWORDS)) {
    if (upper.includes(keyword)) return part;
  }
  return null;
}

function toTitle(folderName: string): string {
  return folderName
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface MaterialUpsertInput {
  title: string;
  type: 'audio' | 'score';
  voicePart: VoicePart | null;
  groupId: string;
  localPath: string;
  fileName: string;
  mimeType: string;
}

async function main() {
  console.log('🌱 Iniciando seed não destrutivo (upsert) de materiais...');

  const audioDir = path.join(MATERIALS_DIR, 'audio');
  const scoreDir = path.join(MATERIALS_DIR, 'score');

  if (!fs.existsSync(audioDir) && !fs.existsSync(scoreDir)) {
    throw new Error(`Diretórios de materiais não encontrados em ${MATERIALS_DIR}. Rode 'python scripts/organize_materials.py' primeiro.`);
  }

  const spotifySlug = 'religiosas-e-liturgicas-somos-os-teus-servidores-senhor';

  // Coleta todos os grupos únicos a partir das subpastas + Spotify
  const validGroupSlugs = new Set<string>([spotifySlug]);

  const collectGroups = (baseDir: string) => {
    if (!fs.existsSync(baseDir)) return;
    for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        validGroupSlugs.add(entry.name);
      }
    }
  };

  collectGroups(audioDir);
  collectGroups(scoreDir);

  // Upsert dos grupos (preserva IDs e relações com RehearsalPlan)
  const groupMap = new Map<string, string>(); // slug → id
  for (const slug of Array.from(validGroupSlugs).sort()) {
    const groupName =
      slug === spotifySlug ? 'Somos os Teus Servidores, Senhor!' : toTitle(slug);
    const group = await prisma.materialGroup.upsert({
      where: { slug },
      update: { name: groupName },
      create: { name: groupName, slug },
    });
    groupMap.set(slug, group.id);
  }

  const validLocalPaths = new Set<string>();
  let createdCount = 0;
  let updatedCount = 0;
  let unchangedCount = 0;

  async function upsertMaterial(input: MaterialUpsertInput) {
    validLocalPaths.add(input.localPath);
    const existing = await prisma.material.findFirst({
      where: { localPath: input.localPath },
    });

    if (!existing) {
      await prisma.material.create({ data: input });
      createdCount++;
      return;
    }

    const changed =
      existing.title !== input.title ||
      existing.type !== input.type ||
      existing.voicePart !== input.voicePart ||
      existing.groupId !== input.groupId ||
      existing.fileName !== input.fileName ||
      existing.mimeType !== input.mimeType;

    if (changed) {
      await prisma.material.update({
        where: { id: existing.id },
        data: {
          title: input.title,
          type: input.type,
          voicePart: input.voicePart,
          groupId: input.groupId,
          fileName: input.fileName,
          mimeType: input.mimeType,
        },
      });
      updatedCount++;
    } else {
      unchangedCount++;
    }
  }

  // Processa áudios
  if (fs.existsSync(audioDir)) {
    for (const groupSlug of fs.readdirSync(audioDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
      const groupId = groupMap.get(groupSlug)!;
      const dirPath = path.join(audioDir, groupSlug);
      for (const file of fs.readdirSync(dirPath).filter((f) => !f.startsWith('.'))) {
        const filePath = path.join(dirPath, file);
        const stat = fs.statSync(filePath);
        if (!stat.isFile()) continue;

        const ext = path.extname(file).toLowerCase();
        const mimeType =
          ext === '.mp4' || ext === '.m4a'
            ? 'audio/mp4'
            : ext === '.mp3'
              ? 'audio/mpeg'
              : ext === '.wav'
                ? 'audio/wav'
                : ext === '.ogg'
                  ? 'audio/ogg'
                  : 'application/octet-stream';

        await upsertMaterial({
          title: path.basename(file, ext).replace(/-/g, ' '),
          type: 'audio',
          voicePart: detectVoicePart(file),
          groupId,
          localPath: `materials/audio/${groupSlug}/${file}`,
          fileName: file,
          mimeType,
        });
      }
    }
  }

  // Processa partituras
  if (fs.existsSync(scoreDir)) {
    for (const groupSlug of fs.readdirSync(scoreDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
      const groupId = groupMap.get(groupSlug)!;
      const dirPath = path.join(scoreDir, groupSlug);
      for (const file of fs.readdirSync(dirPath).filter((f) => !f.startsWith('.'))) {
        const filePath = path.join(dirPath, file);
        const stat = fs.statSync(filePath);
        if (!stat.isFile()) continue;

        const ext = path.extname(file).toLowerCase();
        const mimeType = ext === '.pdf' ? 'application/pdf' : 'application/octet-stream';

        await upsertMaterial({
          title: path.basename(file, ext).replace(/-/g, ' '),
          type: 'score',
          voicePart: null,
          groupId,
          localPath: `materials/score/${groupSlug}/${file}`,
          fileName: file,
          mimeType,
        });
      }
    }
  }

  // Faixa externa do Spotify: Somos os teus servidores, Senhor! (Coro Paulus)
  await upsertMaterial({
    title: 'Todos (Spotify)',
    type: 'audio',
    voicePart: 'todos',
    groupId: groupMap.get(spotifySlug)!,
    localPath: 'https://open.spotify.com/track/0qF5lWPjtd2H7ydBxILPYp',
    fileName: 'spotify-track-0qF5lWPjtd2H7ydBxILPYp',
    mimeType: 'audio/spotify',
  });

  // Remove apenas materiais e grupos obsoletos que não existem mais no acervo
  const removedMaterials = await prisma.material.deleteMany({
    where: {
      OR: [
        { localPath: null },
        { localPath: { notIn: Array.from(validLocalPaths) } },
      ],
    },
  });

  const removedGroups = await prisma.materialGroup.deleteMany({
    where: {
      slug: { notIn: Array.from(validGroupSlugs) },
    },
  });

  // Cria usuário de teste
  const testEmail = 'aluno@canarinhos.com';
  const existingUser = await prisma.user.findUnique({ where: { email: testEmail } });
  if (!existingUser) {
    const hash = await bcrypt.hash('canarinhos123', 10);
    await prisma.user.create({
      data: {
        name: 'Aluno Teste',
        email: testEmail,
        passwordHash: hash,
        role: 'member',
      },
    });
    console.log(`👤 Usuário de teste criado: ${testEmail} / canarinhos123`);
  } else {
    console.log(`👤 Usuário de teste já existe: ${testEmail}`);
  }

  // Cria avisos de teste se não houver nenhum
  const announcementCount = await prisma.announcement.count();
  if (announcementCount === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: 'Ensaio Geral - Preparação para o Concerto',
          content: 'Lembramos a todos os cantores que nosso ensaio geral acontecerá no próximo sábado. Tragam suas partituras e garrafas de água.',
          eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          location: 'Salão Principal do Coro',
        },
        {
          title: 'Novos Áudios de Naipe Disponíveis',
          content: 'Foram adicionados os áudios guias de Soprano, Contralto, Tenor e Baixo para o repertório de Natal. Pratiquem com antecedência!',
          location: 'Plataforma Online',
        },
      ],
    });
    console.log('📢 Avisos de teste cadastrados com sucesso.');
  }

  const totalMaterials = createdCount + updatedCount + unchangedCount;
  console.log(
    `✅ Seed concluído: ${groupMap.size} grupos, ${totalMaterials} materiais (${createdCount} criados, ${updatedCount} atualizados, ${unchangedCount} mantidos, ${removedMaterials.count} materiais removidos, ${removedGroups.count} grupos removidos).`
  );
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });