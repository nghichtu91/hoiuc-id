'use client';

import { useEffect, useMemo, useState } from 'react';
import { useDirection } from '@radix-ui/react-direction';
import {
  ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { LoaderCircleIcon, Search, Trash, X } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTable,
  CardToolbar,
} from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { DataGridColumnHeader } from '@/components/ui/data-grid-column-header';
import { DataGridPagination } from '@/components/ui/data-grid-pagination';
import {
  DataGridTable,
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
} from '@/components/ui/data-grid-table';
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface IData {
  id: string;
  name: string;
  availability: 'online' | 'away' | 'busy' | 'offline';
  avatar: string;
  status: 'Active' | 'Inactive' | 'Pending' | 'Blocked';
  email: string;
  role: string;
  joined: string;
  balance: number;
}

const demoData: IData[] = [
  {
    id: '1',
    name: 'Kathryn Campbell',
    availability: 'online',
    avatar: '1.png',
    status: 'Active',

    email: 'kathryn@apple.com',
    role: 'CEO',
    joined: '2021-04-15',
    balance: 5143.03,
  },
  {
    id: '2',
    name: 'Robert Smith',
    availability: 'away',
    avatar: '2.png',
    status: 'Inactive',

    email: 'robert@openai.com',

    role: 'CTO',
    joined: '2020-07-20',
    balance: 4321.87,
  },
  {
    id: '3',
    name: 'Sophia Johnson',
    availability: 'busy',
    avatar: '3.png',
    status: 'Blocked',

    email: 'sophia@meta.com',

    role: 'Designer',
    joined: '2019-03-12',

    balance: 7654.98,
  },
  {
    id: '4',
    name: 'Lucas Walker',
    availability: 'offline',
    avatar: '4.png',
    status: 'Inactive',

    email: 'lucas@tesla.com',

    role: 'Developer',
    joined: '2022-01-18',

    balance: 3456.45,
  },
  {
    id: '5',
    name: 'Emily Davis',
    availability: 'online',
    avatar: '5.png',
    status: 'Active',

    email: 'emily@sap.com',

    role: 'Lawyer',
    joined: '2023-05-23',
    balance: 9876.54,
  },
  {
    id: '6',
    name: 'Emily Davis',
    availability: 'online',
    avatar: '5.png',
    status: 'Active',

    email: 'emily@sap.com',

    role: 'Lawyer',
    joined: '2023-05-23',
    balance: 9876.54,
  },
];

export default function DataGridDemo() {
  useEffect(() => {
    document.title = 'Lịch sử hành động';
  }, []);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'name', desc: true },
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses] = useState<string[]>([]);

  const filteredData = useMemo(() => {
    return demoData.filter((item) => {
      // Filter by status
      const matchesStatus =
        !selectedStatuses?.length || selectedStatuses.includes(item.status);

      // Filter by search query (case-insensitive)
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        Object.values(item)
          .join(' ') // Combine all fields into a single string
          .toLowerCase()
          .includes(searchLower);

      return matchesStatus && matchesSearch;
    });
  }, [searchQuery, selectedStatuses]);

  const [openEditModal, setOpenEditModal] = useState(false);

  const columns = useMemo<ColumnDef<IData>[]>(
    () => [
      {
        accessorKey: 'id',
        id: 'id',
        header: () => <DataGridTableRowSelectAll />,
        cell: ({ row }) => <DataGridTableRowSelect row={row} />,
        enableSorting: false,
        size: 35,
        meta: {
          headerClassName: '',
          cellClassName: '',
        },
        enableResizing: false,
      },
      {
        accessorKey: 'balance',
        id: 'balance',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Nội dung"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-1.5">
              <div className="font-medium text-foreground">
                {row.original.balance}
              </div>
            </div>
          );
        },
        meta: {
          headerClassName: '',
          cellClassName: 'text-start',
        },
        enableSorting: false,
        enableHiding: true,
        enableResizing: true,
      },
      {
        accessorKey: 'name',
        id: 'name',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Quyền hạn"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-3">
              <div className="space-y-px">
                <div className="font-medium text-foreground">
                  {row.original.name}
                </div>
                <div className="text-muted-foreground">
                  {row.original.email}
                </div>
              </div>
            </div>
          );
        },
        size: 100,
        enableSorting: false,
        enableHiding: false,
        enableResizing: true,
      },
      {
        accessorKey: 'joined',
        id: 'joined',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Ngày tạo"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-3">
              <div className="space-y-px">
                <div className="font-medium text-foreground">
                  {row.original.joined}
                </div>
              </div>
            </div>
          );
        },
        size: 100,
        enableSorting: true,
        enableHiding: false,
        enableResizing: false,
      },
    ],
    [],
  );

  const [columnOrder, setColumnOrder] = useState<string[]>(
    columns.map((column) => column.id as string),
  );

  const table = useReactTable({
    columns,
    data: filteredData,
    pageCount: Math.ceil((filteredData?.length || 0) / pagination.pageSize),
    getRowId: (row: IData) => row.id,
    state: {
      pagination,
      sorting,
      columnOrder,
    },
    columnResizeMode: 'onChange',
    onColumnOrderChange: setColumnOrder,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function handleDeletelogs() {
    if (table.getSelectedRowModel().rows.length <= 0) return;
    setOpenEditModal(true);
  }

  const direction = useDirection();
  const [isDisabled, setIsDisabled] = useState(false);
  useEffect(() => {
    // Automatically toggle button state every 4 seconds
    const interval = setInterval(() => {
      setIsDisabled((prev) => !prev);
    }, 1000);
    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-screen-xl mx-auto flex items-center justify-center px-4 sm:px-4 my-4">
      <DataGrid
        table={table}
        recordCount={filteredData?.length || 0}
        tableLayout={{}}
      >
        <Card>
          <CardHeader>
            <CardHeading>
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
                  <Input
                    placeholder="Tìm kiếm logs theo tên tài khoản..."
                    value={searchQuery}
                    size="md"
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="ps-9 w-80"
                  />
                  {searchQuery.length > 0 && (
                    <Button
                      mode="icon"
                      variant="ghost"
                      className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                      onClick={() => setSearchQuery('')}
                    >
                      <X />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeading>
            <CardToolbar>
              <Button onClick={handleDeletelogs} size="md">
                <Trash />
                Xóa logs đã chọn
              </Button>
            </CardToolbar>
          </CardHeader>
          <CardTable>
            <ScrollArea>
              <DataGridTable />
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardTable>
          <CardFooter>
            <DataGridPagination
              moreLimit={10}
              info="{from} - {to}"
              sizes={[10, 20, 30]}
            />
          </CardFooter>
        </Card>
      </DataGrid>

      <AlertDialog open={openEditModal}>
        <AlertDialogContent dir={direction}>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa logs</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn là xóa logs không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button onClick={() => setOpenEditModal(false)}>Hủy</Button>
            <div className="flex items-center gap-4">
              <Button variant="primary" disabled={isDisabled}>
                {isDisabled ? (
                  <LoaderCircleIcon className="animate-spin size-4" />
                ) : null}
                {isDisabled ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
