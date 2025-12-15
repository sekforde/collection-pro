import 'dotenv/config'
import { db } from '../src/lib/db'
import { Role, ArtworkStatus, SourceType } from '../src/generated/enums'

async function main() {
  // Basic guard so we don't create duplicates if seed is re-run
  const existingProject = await db.project.findFirst({
    where: { name: 'Evercore UK HQ' },
  })

  if (existingProject) {
    console.log('Seed already ran, skipping.')
    return
  }

  const project = await db.project.create({
    data: {
      name: 'Evercore UK HQ',
      clientName: 'Evercore',
      status: 'ACTIVE',
      targetPieceCount: 50,
    },
  })

  const [admin, curator, ops, committee] = await Promise.all([
    db.user.create({
      data: {
        name: 'WEA Admin',
        email: 'admin@example.com',
        role: Role.WEA_ADMIN,
      },
    }),
    db.user.create({
      data: {
        name: 'Curator',
        email: 'curator@example.com',
        role: Role.WEA_CURATOR,
      },
    }),
    db.user.create({
      data: {
        name: 'Operations',
        email: 'ops@example.com',
        role: Role.WEA_OPS,
      },
    }),
    db.user.create({
      data: {
        name: 'Committee Member',
        email: 'committee@example.com',
        role: Role.CLIENT_COMMITTEE,
        projectId: project.id,
      },
    }),
  ])

  const floors = await db.floor.createManyAndReturn({
    data: [
      { projectId: project.id, name: 'GF', order: 0 },
      { projectId: project.id, name: 'L8', order: 1 },
    ],
  })

  const rooms = await db.room.createManyAndReturn({
    data: [
      {
        projectId: project.id,
        floorId: floors[0].id,
        name: 'Reception',
        type: 'RECEPTION',
        tier: 1,
      },
      {
        projectId: project.id,
        floorId: floors[1].id,
        name: 'Client Lounge',
        type: 'CLIENT',
        tier: 1,
      },
    ],
  })

  const themes = await db.theme.createManyAndReturn({
    data: [
      {
        projectId: project.id,
        name: 'Emerging Talent',
        description: 'Highlighting emerging artists.',
        tags: ['Emerging'],
      },
      {
        projectId: project.id,
        name: 'City & Finance',
        description: 'Works reflecting London and finance themes.',
        tags: ['London', 'Finance'],
      },
    ],
  })

  const artists = await db.artist.createManyAndReturn({
    data: [
      {
        projectId: project.id,
        name: 'Alice Smith',
        tags: ['Emerging'],
      },
      {
        projectId: project.id,
        name: 'Bob Johnson',
        tags: ['Cityscape'],
      },
    ],
  })

  const [alice, bob] = artists

  const [art1, art2] = await Promise.all([
    db.artworkCandidate.create({
      data: {
        projectId: project.id,
        artistId: alice.id,
        artistName: 'Alice Smith',
        title: 'Skyline Abstraction',
        year: '2024',
        medium: 'Acrylic on canvas',
        width: 120,
        height: 90,
        sourceType: SourceType.ARTIST,
        askingPrice: 15000,
        targetPrice: 13000,
        currency: 'GBP',
        status: ArtworkStatus.PIPELINE,
        createdByUserId: curator.id,
        narrative: 'An abstracted London skyline in bold colours.',
        themes: {
          connect: [{ id: themes[0].id }],
        },
        recommendedRooms: {
          connect: [{ id: rooms[0].id }],
        },
      },
    }),
    db.artworkCandidate.create({
      data: {
        projectId: project.id,
        artistId: bob.id,
        artistName: 'Bob Johnson',
        title: 'City Lights',
        year: '2023',
        medium: 'Photograph',
        width: 100,
        height: 70,
        sourceType: SourceType.GALLERY,
        askingPrice: 9000,
        targetPrice: 8000,
        currency: 'GBP',
        status: ArtworkStatus.SHORTLISTED,
        createdByUserId: curator.id,
        narrative: 'Night-time cityscape photograph.',
        themes: {
          connect: [{ id: themes[1].id }],
        },
        recommendedRooms: {
          connect: [{ id: rooms[1].id }],
        },
      },
    }),
  ])

  const shortlist = await db.shortlist.create({
    data: {
      projectId: project.id,
      name: 'Initial Committee Shortlist',
      createdByUserId: curator.id,
      publishedToCommittee: true,
      items: {
        create: [
          {
            artworkCandidateId: art2.id,
            ordering: 1,
            committeeNotesPrompt: 'Consider for client floor L8.',
          },
        ],
      },
    },
    include: { items: true },
  })

  await db.approval.create({
    data: {
      artworkCandidateId: art2.id,
      byUserId: committee.id,
      decision: 'APPROVE',
      comment: 'Strong fit for L8 client lounge.',
    },
  })

  console.log('Seed completed:', {
    project: project.id,
    users: [admin.email, curator.email, ops.email, committee.email],
    shortlist: shortlist.id,
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })


