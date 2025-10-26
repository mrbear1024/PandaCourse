import {
  type Article,
  type Course,
  type Enrollment,
  UserRole,
  Visibility,
} from "@prisma/client";

export type SessionUser = {
  id: string;
  role: UserRole;
};

export function isAdmin(user: SessionUser | null | undefined) {
  return user?.role === UserRole.ADMIN;
}

export function isAuthor(user: SessionUser | null | undefined) {
  return user?.role === UserRole.AUTHOR;
}

export function canManageCourse(
  user: SessionUser | null | undefined,
  course: Pick<Course, "authorId">,
) {
  if (!user) return false;
  if (isAdmin(user)) return true;
  if (isAuthor(user) && course.authorId === user.id) return true;
  return false;
}

export function canViewCourse(
  course: Pick<Course, "authorId" | "visibility">,
  user: SessionUser | null | undefined,
) {
  if (course.visibility !== Visibility.PRIVATE) {
    return true;
  }

  if (!user) return false;
  if (isAdmin(user)) return true;
  if (isAuthor(user) && user.id === course.authorId) return true;
  return false;
}

type ArticleAccessContext = {
  user: SessionUser | null | undefined;
  course: Pick<Course, "authorId" | "isFree">;
  article: Pick<Article, "isFreePreview">;
  enrollment?: Pick<Enrollment, "id"> | null;
};

export function canReadArticle({
  user,
  course,
  article,
  enrollment,
}: ArticleAccessContext) {
  if (article.isFreePreview) {
    return true;
  }
  if (course.isFree) {
    return true;
  }
  if (enrollment) {
    return true;
  }
  if (user) {
    if (isAdmin(user)) return true;
    if (isAuthor(user) && user.id === course.authorId) return true;
  }
  return false;
}
