import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";

import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Prisma, Student } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";

import { auth } from "@clerk/nextjs/server";

type StudentList = Student & { class: Class };

const StudentListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const columns = [
    {
      header: "Info",
      accessor: "info",
    },
    {
      header: "Student ID",
      accessor: "studentId",
      className: "hidden md:table-cell",
    },
    {
      header: "Grade",
      accessor: "grade",
      className: "hidden md:table-cell",
    },
    {
      header: "Phone",
      accessor: "phone",
      className: "hidden lg:table-cell",
    },
    {
      header: "Address",
      accessor: "address",
      className: "hidden lg:table-cell",
    },
    ...(role === "admin"
      ? [
          {
            header: "Actions",
            accessor: "action",
          },
        ]
      : []),
  ];

  const renderRow = (item: StudentList) => (
    <tr
      key={item.id}
      className="border-b border-hairline text-sm hover:bg-canvas transition-colors"
    >
      <td className="flex items-center gap-3 py-3 px-4 md:px-2">
        <Image
          src={item.img || "/noAvatar.png"}
          alt=""
          width={36}
          height={36}
          className="md:hidden xl:block w-9 h-9 rounded-full object-cover border border-hairline"
        />
        <div className="flex flex-col">
          <h3 className="font-medium text-ink_text">{item.name} {item.surname}</h3>
          <p className="text-xs text-ink_text-muted">{item.class.name}</p>
        </div>
      </td>
      <td className="hidden md:table-cell px-2 text-ink_text-soft">{item.username}</td>
      <td className="hidden md:table-cell px-2">
        <span className="inline-flex items-center text-xs font-medium bg-ink-50 text-ink-700 rounded-full px-2 py-1">
          Grade {item.class.name[0]}
        </span>
      </td>
      <td className="hidden lg:table-cell px-2 text-ink_text-soft">{item.phone || "—"}</td>
      <td className="hidden lg:table-cell px-2 text-ink_text-soft">{item.address}</td>
      <td className="px-2">
        <div className="flex items-center gap-2">
          <Link href={`/list/students/${item.id}`}>
            <button
              aria-label="View student"
              className="w-7 h-7 flex items-center justify-center rounded-full bg-ink-50 text-ink-700 hover:bg-ink-100 transition-colors"
            >
              <Eye size={14} />
            </button>
          </Link>
          {role === "admin" && (
            <FormContainer table="student" type="delete" id={item.id} />
          )}
        </div>
      </td>
    </tr>
  );

  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  // URL PARAMS CONDITION

  const query: Prisma.StudentWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "teacherId":
            query.class = {
              lessons: {
                some: {
                  teacherId: value,
                },
              },
            };
            break;
          case "search":
            query.name = { contains: value, mode: "insensitive" };
            break;
          default:
            break;
        }
      }
    }
  }

  const [data, count] = await prisma.$transaction([
    prisma.student.findMany({
      where: query,
      include: {
        class: true,
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.student.count({ where: query }),
  ]);

  return (
    <div className="bg-surface border border-hairline rounded-xl flex-1 m-4 mt-0 p-4">
      {/* TOP */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold text-ink_text">All Students</h1>
          <p className="text-xs text-ink_text-muted">{count} total</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <TableSearch />
          {role === "admin" && (
            <div className="self-end md:self-auto">
              <FormContainer table="student" type="create" />
            </div>
          )}
        </div>
      </div>
      {/* LIST */}
      <Table columns={columns} renderRow={renderRow} data={data} />
      {/* PAGINATION */}
      <Pagination page={p} count={count} />
    </div>
  );
};

export default StudentListPage;
