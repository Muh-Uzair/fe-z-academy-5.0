"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import AppSearchBar from "@/components/AppSearchBar";
import AppTable from "@/components/AppTable";
import PageFlexCol from "@/components/PageFlexCol";
import PageHeader from "@/components/PageHeader";
import TableImage from "@/components/TableImage";
import { Badge } from "@/components/ui/badge";
import AppButton from "@/components/AppButton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useClientAction from "@/hooks/useClientAction";
import { deleteCourseAction } from "@/services/course/actions";
import type {
  CourseListItem,
  CourseCategorySummary,
  CourseStatus,
} from "@/response-types/courseResponseTypes";
import type { Pagination } from "@/response-types/userResponseTypes";
import {
  formatCourseLevel,
  getCourseVerificationBadgeVariant,
  getCourseVerificationLabel,
} from "@/features/course-management/courseHelpers";

type StatusFilter = "all" | CourseStatus;

type AllMyCoursesProps = {
  courses: CourseListItem[];
  pagination: Pagination;
  search: string;
  status: StatusFilter;
};

const AllMyCourses = ({
  courses,
  pagination,
  search,
  status,
}: AllMyCoursesProps) => {
  const router = useRouter();
  const [courseToDelete, setCourseToDelete] = useState<CourseListItem | null>(
    null,
  );
  const { run: runDeleteAction, isLoading: isDeleting } = useClientAction();

  const handleConfirmDeleteCourse = async () => {
    if (!courseToDelete) return;
    const response = await runDeleteAction(() =>
      deleteCourseAction(courseToDelete._id),
    );
    if (response?.status === "success") {
      setCourseToDelete(null);
    }
  };

  const updateQuery = (next: {
    search?: string;
    page?: number;
    status?: StatusFilter;
  }) => {
    const nextSearch = next.search ?? search;
    const nextPage = next.page ?? pagination.page ?? 1;
    const nextStatus = next.status ?? status;

    const searchParams = new URLSearchParams();
    if (nextSearch) searchParams.set("search", nextSearch);
    if (nextStatus !== "all") searchParams.set("status", nextStatus);
    if (nextPage > 1) searchParams.set("page", String(nextPage));

    const query = searchParams.toString();
    router.push(
      `/instructor/my-courses/all-my-courses${query ? `?${query}` : ""}`,
    );
  };

  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="All My Courses"
        pageDescription="Review all courses created by you, including verification state and key performance metrics."
      />

      <AppTable
        upperHeader={
          <div className="flex flex-wrap items-center gap-3">
            <div className="max-w-sm flex-1">
              <AppSearchBar
                placeholder="Search my courses..."
                defaultValue={search}
                onChange={(value: string) =>
                  updateQuery({ search: value, page: 1 })
                }
              />
            </div>

            <Select
              value={status}
              onValueChange={(value: StatusFilter) =>
                updateQuery({ status: value, page: 1 })
              }
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="pendingReview">Pending Review</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
        data={courses}
        columns={[
          {
            key: "thumbnailUrl",
            label: "Thumbnail",
            render: (value: string, row: CourseListItem) => (
              <TableImage src={value} alt={row.title} shape="rectangle" />
            ),
          },
          {
            key: "title",
            label: "Title",
            render: (value: string) => (
              <span className="font-medium">{value}</span>
            ),
          },
          {
            key: "price",
            label: "Price",
            render: (value: number) => `$${value}`,
          },
          {
            key: "level",
            label: "Level",
            render: (value: string) => formatCourseLevel(value),
          },
          {
            key: "categoryDetails",
            label: "Category",
            render: (value?: CourseCategorySummary) => value?.name ?? "Uncategorized",
          },
          {
            key: "isVerified",
            label: "Verification",
            render: (_: boolean, row: CourseListItem) => (
              <Badge variant={getCourseVerificationBadgeVariant(row)}>
                {getCourseVerificationLabel(row)}
              </Badge>
            ),
          },
          {
            key: "averageRating",
            label: "Average Rating",
            render: (value: number) => value.toFixed(1),
          },
          {
            key: "totalReviews",
            label: "Total Reviews",
          },
          {
            key: "totalStudentsEnrolled",
            label: "Students Enrolled",
          },
          {
            key: "action",
            label: "Action",
            render: (_: unknown, row: CourseListItem) => (
              <div className="flex items-center gap-2">
                <AppButton href={`/course-details/${row._id}?role=instructor`}>
                  View Details
                </AppButton>
                <AppButton
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="size-10"
                  onClick={() => setCourseToDelete(row)}
                  title="Delete Course"
                  aria-label="Delete Course"
                >
                  <Trash2 className="size-4" />
                </AppButton>
              </div>
            ),
          },
        ]}
        pagination={true}
        paginationMeta={pagination}
        onPageChange={(page) => updateQuery({ page })}
      />

      <AlertDialog
        open={!!courseToDelete}
        onOpenChange={(open) => {
          if (!open) {
            setCourseToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{courseToDelete?.title}&quot;?
              This action cannot be undone and will permanently remove the course
              and its media.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                handleConfirmDeleteCourse();
              }}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageFlexCol>
  );
};

export default AllMyCourses;
