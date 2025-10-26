import {
  CourseStatus,
  type Prisma,
  type Visibility,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { isDatabaseAvailable } from "@/lib/env";
import {
  getMockArticle,
  getMockCourseById,
  getMockCourseCards,
  getMockCourseDetail,
  searchMockCourses,
} from "@/data/mock-courses";

export type CourseCardDTO = {
  id: string;
  slug: string;
  name: string;
  coverUrl: string;
  highlight: string | null;
  priceInCents: number;
  isFree: boolean;
  author: {
    id: string;
    nickname: string | null;
  };
};

export type ArticleListItem = {
  id: string;
  title: string;
  slug: string;
  position: number;
  isFreePreview: boolean;
};

type ListCourseParams = {
  page: number;
  pageSize: number;
  q?: string;
  category?: string;
  tag?: string;
  status?: CourseStatus;
  visibility?: Visibility;
};

export async function listPublishedCourses({
  page,
  pageSize,
  q,
  category,
  tag,
}: ListCourseParams) {
  if (!isDatabaseAvailable()) {
    const cards = searchMockCourses({ q, category, tag });
    const total = cards.length;
    const start = (page - 1) * pageSize;
    const items = cards.slice(start, start + pageSize);
    return { total, items };
  }

  const where: Prisma.CourseWhereInput = {
    deletedAt: null,
    status: CourseStatus.PUBLISHED,
    visibility: "PUBLISHED",
  };

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { desc: { contains: q, mode: "insensitive" } },
      { highlight: { contains: q, mode: "insensitive" } },
      { tags: { has: q } },
    ];
  }

  if (category) {
    where.category = category;
  }

  if (tag) {
    where.tags = { has: tag };
  }

  const [total, items] = await prisma.$transaction([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        name: true,
        coverUrl: true,
        highlight: true,
        priceInCents: true,
        isFree: true,
        author: {
          select: {
            id: true,
            nickname: true,
          },
        },
      },
    }),
  ]);

  return {
    total,
    items: items as CourseCardDTO[],
  };
}

export async function getCourseDetailBySlug(slug: string) {
  if (!isDatabaseAvailable()) {
    return getMockCourseDetail(slug);
  }

  const course = await prisma.course.findFirst({
    where: {
      slug,
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      coverUrl: true,
      desc: true,
      highlight: true,
      priceInCents: true,
      isFree: true,
      status: true,
      visibility: true,
      category: true,
      tags: true,
      totalLessons: true,
      totalDuration: true,
      authorId: true,
      author: {
        select: {
          id: true,
          nickname: true,
        },
      },
    },
  });

  if (!course) return null;

  const articles = await prisma.article.findMany({
    where: {
      courseId: course.id,
      deletedAt: null,
    },
    orderBy: { position: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
      position: true,
      isFreePreview: true,
    },
  });

  return { course, articles } as {
    course: typeof course;
    articles: ArticleListItem[];
  };
}

export async function getCourseArticleBySlug(courseSlug: string, articleSlug: string) {
  if (!isDatabaseAvailable()) {
    return getMockArticle(courseSlug, articleSlug);
  }

  const article = await prisma.article.findFirst({
    where: {
      slug: articleSlug,
      deletedAt: null,
      course: {
        slug: courseSlug,
        deletedAt: null,
      },
    },
    select: {
      id: true,
      title: true,
      slug: true,
      contentMdx: true,
      videoUrl: true,
      position: true,
      isFreePreview: true,
      course: {
        select: {
          id: true,
          name: true,
          slug: true,
          authorId: true,
          isFree: true,
        },
      },
    },
  });

  if (!article) return null;

  const adjacent = await prisma.article.findMany({
    where: { courseId: article.course.id, deletedAt: null },
    orderBy: { position: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
      position: true,
      isFreePreview: true,
    },
  });

  const index = adjacent.findIndex((item) => item.slug === article.slug);
  const previous = index > 0 ? adjacent[index - 1] : null;
  const next = index >= 0 && index < adjacent.length - 1 ? adjacent[index + 1] : null;

  return {
    article,
    previous,
    next,
    tocSource: adjacent,
  };
}

export async function getUserEnrollment(userId: string, courseId: string) {
  if (!isDatabaseAvailable()) {
    return null;
  }
  return prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
  });
}

export async function listPurchasedCourses(userId: string) {
  if (!isDatabaseAvailable()) {
    return getMockCourseCards().slice(0, 1);
  }
  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId,
      course: { deletedAt: null },
    },
    select: {
      course: {
        select: {
          id: true,
          slug: true,
          name: true,
          coverUrl: true,
          highlight: true,
          priceInCents: true,
          isFree: true,
          author: {
            select: { id: true, nickname: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return enrollments
    .filter((item) => item.course)
    .map((item) => item.course as CourseCardDTO);
}

export async function findCourseById(courseId: string) {
  if (!isDatabaseAvailable()) {
    return getMockCourseById(courseId);
  }
  return prisma.course.findFirst({
    where: {
      id: courseId,
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      coverUrl: true,
      priceInCents: true,
      isFree: true,
      status: true,
      visibility: true,
      authorId: true,
      author: {
        select: {
          id: true,
          nickname: true,
        },
      },
    },
  });
}
